"""
train_model.py — Reference training script for the NeuroScan AI classifier.

This script implements Steps 1 & 2 of the project spec (data preprocessing
+ EfficientNetB0 transfer learning). It is intentionally separate from the
FastAPI runtime because TensorFlow is heavy and not installed in this
container. Run it locally on a machine with a GPU (or Colab) like so:

    pip install tensorflow scikit-learn matplotlib opencv-python pillow
    python train_model.py --data ./dataset --out ./saved_model

Expected dataset structure (any of these names work, will be auto-mapped
to the 4 target classes):

    dataset/
        brain_tumor/yes/*.jpg     -> Brain Tumor
        brain_tumor/no/*.jpg      -> Normal
        pneumonia/PNEUMONIA/*.jpg -> Pneumonia
        pneumonia/NORMAL/*.jpg    -> Normal
        covid/COVID/*.jpg         -> COVID-19
        covid/NORMAL/*.jpg        -> Normal

Output: saved_model/diagnosis_model.h5  (loaded automatically by predictor.py)
"""
from __future__ import annotations

import argparse
import os
import shutil
from pathlib import Path
from typing import Dict, List, Tuple

# These imports are not required at runtime by the FastAPI server, only when
# the user actually trains a model on their own machine.
try:
    import numpy as np
    import tensorflow as tf
    from sklearn.metrics import classification_report
    from sklearn.utils.class_weight import compute_class_weight
    from tensorflow.keras.applications import EfficientNetB0
    from tensorflow.keras.applications.efficientnet import preprocess_input
    from tensorflow.keras.callbacks import (
        EarlyStopping,
        ModelCheckpoint,
        ReduceLROnPlateau,
    )
    from tensorflow.keras.layers import Dense, Dropout, GlobalAveragePooling2D
    from tensorflow.keras.models import Model
    from tensorflow.keras.optimizers import Adam
    from tensorflow.keras.preprocessing.image import ImageDataGenerator
    import matplotlib.pyplot as plt
except ImportError as e:  # pragma: no cover
    print(f"[train_model] Missing dependency: {e}. Install requirements first.")
    raise SystemExit(1)

LABELS = ["Brain Tumor", "Pneumonia", "COVID-19", "Normal"]
IMG_SIZE = 224
BATCH_SIZE = 32
EPOCHS = 30

# Map folder names → class labels
FOLDER_MAP: Dict[str, str] = {
    "yes": "Brain Tumor",
    "no": "Normal",
    "PNEUMONIA": "Pneumonia",
    "NORMAL": "Normal",
    "COVID": "COVID-19",
    "brain_tumor": "Brain Tumor",
}


def collect_dataset(src: Path, staging: Path) -> None:
    """Flatten the heterogeneous dataset into a class-per-folder layout."""
    if staging.exists():
        shutil.rmtree(staging)
    for label in LABELS:
        (staging / label).mkdir(parents=True, exist_ok=True)

    for folder in src.rglob("*"):
        if not folder.is_dir():
            continue
        name = folder.name
        label = FOLDER_MAP.get(name)
        if not label:
            continue
        for img in folder.iterdir():
            if img.suffix.lower() in {".jpg", ".jpeg", ".png", ".bmp"}:
                target = staging / label / f"{folder.parent.name}_{img.name}"
                try:
                    shutil.copyfile(img, target)
                except OSError:
                    pass


def build_model() -> Model:
    base = EfficientNetB0(include_top=False, weights="imagenet", input_shape=(IMG_SIZE, IMG_SIZE, 3))
    base.trainable = False
    x = GlobalAveragePooling2D()(base.output)
    x = Dense(256, activation="relu")(x)
    x = Dropout(0.4)(x)
    out = Dense(len(LABELS), activation="softmax")(x)
    model = Model(base.input, out)
    model.compile(optimizer=Adam(1e-3), loss="categorical_crossentropy", metrics=["accuracy"])
    return model


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--data", required=True, help="Path to raw dataset root")
    ap.add_argument("--out", default="./saved_model", help="Where to save diagnosis_model.h5")
    args = ap.parse_args()

    raw = Path(args.data)
    staging = Path("./_staging_dataset")
    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)

    print("[1/5] Collecting and re-labeling dataset…")
    collect_dataset(raw, staging)

    print("[2/5] Building data generators…")
    augment = ImageDataGenerator(
        preprocessing_function=preprocess_input,
        rotation_range=15, zoom_range=0.15, horizontal_flip=True,
        validation_split=0.2,
    )
    train_gen = augment.flow_from_directory(
        staging, target_size=(IMG_SIZE, IMG_SIZE), batch_size=BATCH_SIZE,
        class_mode="categorical", subset="training", classes=LABELS,
    )
    val_gen = augment.flow_from_directory(
        staging, target_size=(IMG_SIZE, IMG_SIZE), batch_size=BATCH_SIZE,
        class_mode="categorical", subset="validation", classes=LABELS,
    )

    print("[3/5] Computing class weights…")
    y_train = train_gen.classes
    weights = compute_class_weight("balanced", classes=np.unique(y_train), y=y_train)
    class_weight = dict(enumerate(weights))

    print("[4/5] Training EfficientNetB0 transfer model…")
    model = build_model()
    ckpt = out_dir / "diagnosis_model.h5"
    callbacks = [
        EarlyStopping(patience=5, restore_best_weights=True, monitor="val_accuracy"),
        ModelCheckpoint(str(ckpt), save_best_only=True, monitor="val_accuracy"),
        ReduceLROnPlateau(patience=3, factor=0.3, monitor="val_loss"),
    ]
    history = model.fit(train_gen, validation_data=val_gen, epochs=EPOCHS,
                        class_weight=class_weight, callbacks=callbacks)

    print("[5/5] Evaluating & saving artifacts…")
    val_gen.reset()
    y_pred = model.predict(val_gen).argmax(axis=1)
    y_true = val_gen.classes
    print(classification_report(y_true, y_pred, target_names=LABELS))

    # Plot curves
    fig, ax = plt.subplots(1, 2, figsize=(10, 4))
    ax[0].plot(history.history["accuracy"], label="train")
    ax[0].plot(history.history["val_accuracy"], label="val")
    ax[0].set_title("Accuracy"); ax[0].legend()
    ax[1].plot(history.history["loss"], label="train")
    ax[1].plot(history.history["val_loss"], label="val")
    ax[1].set_title("Loss"); ax[1].legend()
    fig.savefig(out_dir / "training_curves.png", dpi=120, bbox_inches="tight")
    print(f"Saved model -> {ckpt}")


if __name__ == "__main__":
    main()