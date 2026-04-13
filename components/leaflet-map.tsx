import { ThemedText } from "@/components/themed-text";
import { useThemeColor } from "@/hooks/use-theme-color";
import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { WebView } from "react-native-webview";

type Listing = {
  id: string;
  propertyType: string;
  currency: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  location?: {
    latitude: number;
    longitude: number;
  };
  createdAt?: any;
};

type LeafletMapProps = {
  listings?: Listing[];
  initialRegion?: {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  };
  onMarkerPress?: (listingId: string) => void;
  onMapPress?: (coordinate: { latitude: number; longitude: number }) => void;
  interactive?: boolean;
  showUserLocation?: boolean;
};

export default function LeafletMap({
  listings = [],
  initialRegion = {
    latitude: 34.8021, // Default to Syria
    longitude: 38.9968,
    latitudeDelta: 10,
    longitudeDelta: 10,
  },
  onMarkerPress,
  onMapPress,
  interactive = true,
  showUserLocation = false,
}: LeafletMapProps) {
  const webViewRef = useRef<WebView>(null);
  const primaryColor = useThemeColor({}, "primary");
  const [webViewError, setWebViewError] = useState<string | null>(null);

  // Convert primary color to hex for Leaflet
  const primaryColorHex = primaryColor.startsWith("#")
    ? primaryColor
    : "#007AFF";

  // Remove unused function - now defined in HTML
  // const getPropertyIconHtml = (type: string) => {
  //   const iconMap: { [key: string]: string } = {
  //     Home: "🏠",
  //     Apartment: "🏢",
  //     Land: "🌱",
  //     Farm: "🌳",
  //     Floor: "🏠",
  //   };
  //   return iconMap[type] || "🏠";
  // };

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
      <meta http-equiv="Content-Security-Policy" content="default-src * 'unsafe-inline' 'unsafe-eval' data: blob:;">
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
      <style>
        body {
          margin: 0;
          padding: 0;
          overflow: hidden;
          background-color: #f0f0f0;
        }
        #map {
          height: 100vh;
          width: 100vw;
          background-color: #e0e0e0;
        }
        .leaflet-container {
          touch-action: none;
          background-color: #ffffff;
        }
        .custom-marker {
          background-color: ${primaryColorHex};
          border: 3px solid white;
          border-radius: 50%;
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
        .loading {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          font-size: 16px;
          color: #666;
          z-index: 1000;
        }
      </style>
    </head>
    <body>
      <div id="map">
        <div class="loading">Loading map...</div>
      </div>
      <script>
        console.log('Starting map initialization...');

        // Check if Leaflet is loaded
        if (typeof L === 'undefined') {
          console.error('Leaflet library not loaded!');
          document.getElementById('map').innerHTML = '<div style="padding: 20px; color: red;">Error: Map library failed to load</div>';
          return;
        }

        console.log('Leaflet loaded successfully');

        function getPropertyIconHtml(type) {
          var iconMap = {
            'Home': '🏠',
            'Apartment': '🏢',
            'Land': '🌱',
            'Farm': '🌾',
            'Floor': '🏬',
            'Selected Location': '📍'
          };
          return iconMap[type] || '📍';
        }

        try {
          var map = L.map('map', {
            center: [${initialRegion.latitude}, ${initialRegion.longitude}],
            zoom: 7,
            zoomControl: true,
            attributionControl: true
          });

          console.log('Map object created');

          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19,
            errorTileUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
          }).addTo(map);

          console.log('Tile layer added');

          // Remove loading message
          var loadingDiv = document.querySelector('.loading');
          if (loadingDiv) {
            loadingDiv.remove();
          }

          ${
            onMapPress
              ? `
          function handleMapPress(e) {
            console.log('Map pressed at:', e.latlng);
            var coordinate = {
              latitude: e.latlng.lat,
              longitude: e.latlng.lng
            };
            console.log('Sending coordinate:', coordinate);

            if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
              window.ReactNativeWebView.postMessage(JSON.stringify({
                type: 'map_press',
                latitude: e.latlng.lat,
                longitude: e.latlng.lng
              }));
            } else {
              console.warn('ReactNativeWebView not available');
            }
          }

          map.on('click', handleMapPress);
          map.on('touchstart', handleMapPress);
          console.log('Map press events attached');
          `
              : ""
          }

          var markers = [];

          function addMarkers(listings) {
            console.log('addMarkers called with:', listings);

            // Clear existing markers
            markers.forEach(function(marker) {
              map.removeLayer(marker);
            });
            markers = [];

            if (!listings || listings.length === 0) {
              console.log('No listings to add');
              return;
            }

            listings.forEach(function(listing) {
              console.log('Processing listing:', listing);
              if (listing.location && typeof listing.location.latitude === 'number' && typeof listing.location.longitude === 'number') {
                console.log('Adding marker for:', listing.propertyType, 'at', listing.location);

                try {
                  var iconEmoji = getPropertyIconHtml(listing.propertyType);
                  var iconHtml = '<div class="custom-marker">' + iconEmoji + '</div>';
                  var customIcon = L.divIcon({
                    html: iconHtml,
                    className: 'custom-marker-icon',
                    iconSize: [40, 40],
                    iconAnchor: [20, 20]
                  });

                  var marker = L.marker([listing.location.latitude, listing.location.longitude], {
                    icon: customIcon
                  }).addTo(map);

                  marker.bindPopup('<b>' + (listing.propertyType || 'Unknown') + '</b><br>' +
                    'Price: ' + (listing.price || 0) + ' ' + (listing.currency || '') + '<br>' +
                    'Beds: ' + (listing.bedrooms || 0) + ', Baths: ' + (listing.bathrooms || 0) + '<br>' +
                    '<button onclick="handleMarkerPress(\'' + listing.id + '\')">View Details</button>');

                  markers.push(marker);
                  console.log('Marker added successfully at:', listing.location);
                } catch (markerError) {
                  console.error('Error adding marker:', markerError);
                }
              } else {
                console.warn('Listing has invalid location:', listing);
              }
            });

            // Fit map to show all markers if there are any
            if (markers.length > 0) {
              try {
                var group = new L.featureGroup(markers);
                map.fitBounds(group.getBounds().pad(0.1));
                console.log('Map fitted to bounds with', markers.length, 'markers');
              } catch (boundsError) {
                console.error('Error fitting bounds:', boundsError);
              }
            } else {
              console.log('No markers to fit bounds');
            }
          }

          // Global function for marker press
          window.handleMarkerPress = function(listingId) {
            console.log('Marker pressed:', listingId);
            if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
              window.ReactNativeWebView.postMessage(JSON.stringify({
                type: 'marker_press',
                id: listingId
              }));
            }
          };

          // Initial markers
          console.log('Initial listings:', ${JSON.stringify(listings)});
          addMarkers(${JSON.stringify(listings)});

          // Listen for messages from React Native
          window.addEventListener('message', function(event) {
            console.log('Received message:', event.data);
            try {
              var data = JSON.parse(event.data);
              console.log('Parsed message:', data);
              if (data.type === 'update_markers') {
                addMarkers(data.listings);
              } else if (data.type === 'set_view') {
                map.setView([data.lat, data.lng], data.zoom || 13);
              }
            } catch (e) {
              console.error('Error parsing message:', e, event.data);
            }
          });

          console.log('Map initialization completed successfully');

        } catch (error) {
          console.error('Map initialization error:', error);
          document.getElementById('map').innerHTML = '<div style="padding: 20px; color: red;">Error initializing map: ' + error.message + '</div>';
        }
      </script>
    </body>
    </html>
  `;

  useEffect(() => {
    // Update markers when listings change
    console.log("useEffect triggered with listings:", listings);
    if (webViewRef.current) {
      const message = {
        type: "update_markers",
        listings: listings,
      };
      console.log("Sending message to WebView:", message);
      webViewRef.current.postMessage(JSON.stringify(message));
    } else {
      console.log("WebView ref not available");
    }
  }, [listings]);

  const handleMessage = (event: any) => {
    console.log("WebView message received:", event.nativeEvent.data);
    const message = event.nativeEvent.data;
    try {
      const data = JSON.parse(message);
      console.log("Parsed message:", data);

      if (data.type === "webview_ready") {
        console.log("WebView is ready");
      } else if (data.type === "marker_press") {
        console.log("Marker pressed:", data.id);
        onMarkerPress?.(data.id);
      } else if (data.type === "map_press") {
        console.log("Map pressed at:", data.latitude, data.longitude);
        const coordinate = {
          latitude: data.latitude,
          longitude: data.longitude,
        };
        console.log("Setting location to:", coordinate);
        onMapPress?.(coordinate);
      }
    } catch (error) {
      console.log(
        "Failed to parse WebView message as JSON, trying legacy format. Error:",
        error,
      );
      if (message.startsWith("marker_press_")) {
        const listingId = message.replace("marker_press_", "");
        console.log("Marker pressed (legacy):", listingId);
        onMarkerPress?.(listingId);
      } else if (message.startsWith("map_press_")) {
        const coords = message.replace("map_press_", "").split("_");
        const latitude = parseFloat(coords[0]);
        const longitude = parseFloat(coords[1]);
        console.log("Map pressed (legacy) at:", latitude, longitude);
        onMapPress?.({ latitude, longitude });
      }
    }
  };

  const injectedJavaScript = `
    console.log('Injected JavaScript executed');
    console.log('Window object:', window);
    console.log('ReactNativeWebView exists:', typeof window.ReactNativeWebView);

    if (!window.ReactNativeWebView) {
      console.log('Creating ReactNativeWebView object');
      window.ReactNativeWebView = {
        postMessage: function(message) {
          console.log('Posting message via injected object:', message);
          try {
            window.postMessage(message, '*');
          } catch (e) {
            console.error('Error posting message:', e);
          }
        }
      };
    } else {
      console.log('ReactNativeWebView already exists');
    }

    // Test communication
    setTimeout(function() {
      console.log('Testing communication...');
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({type: 'webview_ready'}));
      }
    }, 1000);

    true;
  `;

  return (
    <View style={styles.container}>
      {webViewError ? (
        <View style={styles.errorContainer}>
          <ThemedText style={styles.errorText}>{webViewError}</ThemedText>
        </View>
      ) : (
        <WebView
          ref={webViewRef}
          source={{ html: htmlContent }}
          style={styles.webview}
          onMessage={handleMessage}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          scrollEnabled={false}
          bounces={false}
          mixedContentMode="always"
          allowFileAccess={true}
          allowFileAccessFromFileURLs={true}
          allowUniversalAccessFromFileURLs={true}
          originWhitelist={["*"]}
          injectedJavaScript={injectedJavaScript}
          scalesPageToFit={false}
          startInLoadingState={true}
          onLoadStart={() => {
            console.log("WebView load started");
            setWebViewError(null);
          }}
          onLoadEnd={() => {
            console.log("WebView load ended");
          }}
          onError={(error) => {
            console.log("WebView error:", error);
            setWebViewError(
              "Failed to load map. Please check your internet connection.",
            );
          }}
          onLoadProgress={(progress) =>
            console.log("WebView load progress:", progress.nativeEvent.progress)
          }
          onHttpError={(error) => console.log("WebView HTTP error:", error)}
          onRenderProcessGone={(error) =>
            console.log("WebView render process gone:", error)
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderRadius: 16,
    backgroundColor: "#f0f0f0", // Add background color to see if container is rendering
  },
  webview: {
    flex: 1,
    backgroundColor: "#ffffff", // Ensure WebView has a background
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },
});
