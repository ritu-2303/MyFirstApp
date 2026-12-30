import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

// Follow the tile usage policy: https://operations.osmfoundation.org/policies/tiles/

const html = `
<!DOCTYPE html>
<html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">

    <link
      rel="stylesheet"
      href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
    />

    <style>
      html,
      body,
      #map {
        height: 100%;
        margin: 0;
      }
    </style>
  </head>

  <body>
    <div id="map"></div>

    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>

    <script>
      function send(data) {
        window.ReactNativeWebView.postMessage(JSON.stringify(data));
      }

      if (!window.L) {
        send({ type: 'error' });
      } else {

        var map = L.map('map').setView([22.97, 78.65], 4);

        L.tileLayer(
          'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
          {
            maxZoom: 19,
            attribution: '&copy; OpenStreetMap contributors'
          }
        ).addTo(map);

        var marker = L.marker(map.getCenter(), {
          draggable: true
        }).addTo(map);

        function moved(p) {
          p = p.wrap();

          marker.setLatLng(p);

          send({
            type: 'move',
            latitude: p.lat,
            longitude: p.lng
          });
        }

        map.on('click', function (e) {
          moved(e.latlng);
        });

        marker.on('dragend', function () {
          moved(marker.getLatLng());
        });

        window.showPoint = function (lat, lng) {
          marker.setLatLng([lat, lng]);
          map.setView([lat, lng], 17);
        };

        send({ type: 'ready' });
      }
    </script>
  </body>
</html>
`;


const source = { html, baseUrl: 'https://com.myfirstapp' };

// focus: a new object each time the map should jump to a point.
export default function AddressMap({ focus, onMove }) {
  const webView = useRef(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (ready && focus) {
      webView.current?.injectJavaScript(
        `window.showPoint(${Number(focus.latitude)}, ${Number(focus.longitude)}); true;`,
      );
    }
  }, [ready, focus]);

  const reload = () => {
    setReady(false);
    setFailed(false);
    setAttempt(n => n + 1);
  };

  const onMessage = event => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'ready') setReady(true);
      if (data.type === 'error') setFailed(true);
      if (data.type === 'move') onMove({ latitude: data.latitude, longitude: data.longitude });
    } catch (_) {
      // Ignore messages that are not from our map.
    }
  };

  return (
    <View style={styles.box}>
      {failed ? (
        <Pressable style={styles.center} onPress={reload}>
          <Text>Map could not load. Check your internet and tap to retry.</Text>
        </Pressable>
      ) : (
        <WebView
          key={attempt}
          ref={webView}
          source={source}
          originWhitelist={['*']}
          applicationNameForUserAgent="MyFirstApp/1.0"
          onMessage={onMessage}
          onError={() => setFailed(true)}
          onRenderProcessGone={reload}
          // Stops attribution links from replacing the map.
          onShouldStartLoadWithRequest={request => !request.url.includes('leafletjs.com') && !request.url.includes('openstreetmap.org/copyright')}
          nestedScrollEnabled
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { height: 280, borderRadius: 12, overflow: 'hidden' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
});
