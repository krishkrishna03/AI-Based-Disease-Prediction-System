"""
Hospital finder — proxies to OpenStreetMap Overpass API (no API key required).
GET /api/hospitals/nearby?lat=...&lon=...&radius=5000
"""

import requests
from flask import Blueprint, jsonify, request

hospitals_bp = Blueprint("hospitals", __name__)

OVERPASS_URL = "https://overpass-api.de/api/interpreter"


@hospitals_bp.route("/nearby", methods=["GET"])
def nearby():
    lat    = request.args.get("lat")
    lon    = request.args.get("lon")
    radius = int(request.args.get("radius", 5000))   # metres, default 5 km

    if not lat or not lon:
        return jsonify({"error": "lat and lon query params are required"}), 400

    query = f"""
    [out:json][timeout:15];
    (
      node[amenity=hospital](around:{radius},{lat},{lon});
      node[amenity=clinic](around:{radius},{lat},{lon});
      node[healthcare=hospital](around:{radius},{lat},{lon});
    );
    out body;
    """
    try:
        resp = requests.post(OVERPASS_URL, data={"data": query}, timeout=20)
        resp.raise_for_status()
        elements = resp.json().get("elements", [])
    except Exception as e:
        return jsonify({"error": f"Could not reach map service: {e}"}), 503

    hospitals = []
    for el in elements[:25]:
        tags = el.get("tags", {})
        name = tags.get("name") or tags.get("operator") or "Unnamed Facility"
        hospitals.append({
            "name":    name,
            "lat":     el.get("lat"),
            "lon":     el.get("lon"),
            "type":    tags.get("amenity") or tags.get("healthcare", "hospital"),
            "phone":   tags.get("phone",  tags.get("contact:phone", "")),
            "website": tags.get("website", tags.get("contact:website", "")),
            "address": ", ".join(filter(None, [
                tags.get("addr:housenumber"), tags.get("addr:street"),
                tags.get("addr:city"), tags.get("addr:postcode"),
            ])),
            "maps_url": f"https://www.google.com/maps/search/?api=1&query={el.get('lat')},{el.get('lon')}",
        })

    hospitals.sort(key=lambda h: h["name"])
    return jsonify({"hospitals": hospitals, "total": len(hospitals), "radius_m": radius})
