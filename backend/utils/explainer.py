"""
Feature-importance-based prediction explainer.
Uses model.feature_importances_ for tree-based models
and coefficient magnitudes for linear/SVM models.
"""

import numpy as np


def explain(model, feature_names: list, input_values: list, top_n: int = 5) -> list:
    """
    Return the top_n features that most influenced the prediction.
    Returns list of {feature, value, importance_pct, direction}.
    """
    names  = list(feature_names)
    values = list(input_values)

    # Tree-based models expose feature_importances_
    if hasattr(model, "feature_importances_"):
        importances = model.feature_importances_
    elif hasattr(model, "coef_"):
        importances = np.abs(model.coef_[0])
    else:
        # Fallback: equal importance
        importances = np.ones(len(names)) / len(names)

    total = importances.sum() or 1.0
    pcts  = importances / total * 100

    sorted_idx = np.argsort(pcts)[::-1][:top_n]
    result = []
    for i in sorted_idx:
        result.append({
            "feature":        names[i],
            "value":          round(float(values[i]), 4),
            "importance_pct": round(float(pcts[i]), 2),
            "impact":         "High" if pcts[i] >= 20 else "Medium" if pcts[i] >= 10 else "Low",
        })
    return result
