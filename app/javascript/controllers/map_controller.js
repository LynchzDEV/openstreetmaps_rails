import { Controller } from "@hotwired/stimulus";

export default class extends Controller {
  static values = { locations: Array };

  connect() {
    this.markers = [];
    this.initializeMap();
  }

  disconnect() {
    if (this.map) {
      this.map.remove();
    }
  }

  async initializeMap() {
    try {
      const L = await this.loadLeaflet();
      this.L = L;

      this.map = L.map(this.element, {
        center: [13.7563, 100.5018], // Bangkok, Thailand
        zoom: 12,
        zoomControl: true,
        attributionControl: true,
      });

      this.addTileLayer();
      this.addLocationMarkers();

      setTimeout(() => {
        this.fitAllMarkers();
      }, 1000);
    } catch (error) {
      console.error("Failed to initialize map:", error);
      this.showError("Failed to load map. Please refresh the page.");
    }
  }

  addTileLayer() {
    const tileProviders = [
      {
        name: "OpenFreeMap",
        url: "https://tiles.openfreemap.org/osm/{z}/{x}/{y}.png",
        options: {
          maxZoom: 19,
          attribution:
            '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        },
      },
      {
        name: "OpenStreetMap",
        url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        options: {
          maxZoom: 19,
          attribution:
            '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        },
      },
    ];

    let tileLayerAdded = false;

    const tryTileProvider = (index) => {
      if (index >= tileProviders.length) {
        console.error("All tile providers failed");
        this.showError(
          "Unable to load map tiles. Please check your internet connection.",
        );
        return;
      }

      const provider = tileProviders[index];
      const tileLayer = this.L.tileLayer(provider.url, provider.options);

      tileLayer.on("load", () => {
        tileLayerAdded = true;
      });

      tileLayer.on("tileerror", (error) => {
        if (!tileLayerAdded) {
          this.map.removeLayer(tileLayer);
          setTimeout(() => tryTileProvider(index + 1), 1000);
        }
      });

      tileLayer.addTo(this.map);

      setTimeout(() => {
        if (!tileLayerAdded) {
          this.map.removeLayer(tileLayer);
          tryTileProvider(index + 1);
        }
      }, 5000);
    };

    tryTileProvider(0);
  }

  async loadLeaflet() {
    if (window.L) {
      return window.L;
    }

    const cssLink = document.createElement("link");
    cssLink.rel = "stylesheet";
    cssLink.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    cssLink.integrity = "sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=";
    cssLink.crossOrigin = "";
    document.head.appendChild(cssLink);

    await new Promise((resolve) => {
      cssLink.onload = resolve;
      cssLink.onerror = resolve;
    });

    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      script.integrity = "sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=";
      script.crossOrigin = "";
      script.onload = () => {
        resolve(window.L);
      };
      script.onerror = (error) => {
        reject(error);
      };
      document.head.appendChild(script);
    });
  }

  addLocationMarkers() {
    if (!this.locationsValue || this.locationsValue.length === 0) {
      return;
    }

    this.locationsValue.forEach((location) => {
      try {
        const marker = this.createCustomMarker(location);
        marker.addTo(this.map);
        this.markers.push(marker);
      } catch (error) {
        console.error("Error creating marker for location:", location, error);
      }
    });
  }

  createCustomMarker(location) {
    const customIcon = this.createCustomIcon(location.pin_type, location.name);

    const marker = this.L.marker([location.lat, location.lng], {
      icon: customIcon,
    });

    const popupContent = `
      <div class="p-3">
        <h3 class="font-bold text-lg mb-2">${location.name}</h3>
        <p class="text-gray-600 mb-2">${location.description}</p>
        <div class="flex items-center text-sm text-gray-500">
          <span class="mr-2">📍</span>
          <span>${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}</span>
        </div>
      </div>
    `;
    marker.bindPopup(popupContent);

    return marker;
  }

  createCustomIcon(pinType, name) {
    const colors = {
      park: "#10B981",
      landmark: "#F59E0B",
      bridge: "#3B82F6",
      temple: "#8B5CF6",
      market: "#EF4444",
      museum: "#6B7280",
    };

    const color = colors[pinType] || "#EC4899";

    const svgIcon = `
      <svg width="32" height="40" viewBox="0 0 32 40" xmlns="http://www.w3.org/2000/svg">
        <path d="M16 0C7.2 0 0 7.2 0 16c0 8 16 24 16 24s16-16 16-24c0-8.8-7.2-16-16-16z"
              fill="${color}" stroke="#ffffff" stroke-width="2"/>
        <circle cx="16" cy="16" r="6" fill="#ffffff"/>
        <text x="16" y="48" text-anchor="middle" fill="${color}" font-size="10" font-weight="bold">
          ${name.substring(0, 8)}${name.length > 8 ? "..." : ""}
        </text>
      </svg>
    `;

    return this.L.divIcon({
      html: svgIcon,
      className: "custom-div-icon",
      iconSize: [32, 40],
      iconAnchor: [16, 40],
      popupAnchor: [0, -40],
    });
  }

  fitAllMarkers() {
    if (!this.map || !this.markers || this.markers.length === 0) {
      return;
    }

    try {
      const group = new this.L.featureGroup(this.markers);
      this.map.fitBounds(group.getBounds(), { padding: [20, 20] });
    } catch (error) {
      console.error("Error fitting markers:", error);
    }
  }

  showError(message) {
    this.element.innerHTML = `
      <div class="flex items-center justify-center h-full bg-red-50 border-2 border-red-200 rounded-lg">
        <div class="text-center">
          <div class="text-red-600 text-lg font-semibold mb-2">Map Error</div>
          <div class="text-red-500">${message}</div>
          <button onclick="location.reload()" class="mt-4 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded">
            Reload Page
          </button>
        </div>
      </div>
    `;
  }
}