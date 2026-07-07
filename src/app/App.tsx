import React, { useRef, useState } from 'react';
import { StyleSheet, View, Alert } from 'react-native';
import MapView from 'react-native-maps';
import { Searchbar } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

export default function App() {
  const mapRef = useRef<MapView>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const buscar = async (busqueda: string) => {
    if (!busqueda.trim()) return;

    try {
      const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(busqueda)}&format=json&limit=1`;

      const response = await fetch(url, {
        headers: {
          'User-Agent': 'FindMyFruit/1.0 (contacto@tuemail.com)',
        },
      });
      const data = await response.json();

      if (data.length > 0) {
        const { lat, lon, boundingbox } = data[0];
        const [south, north, west, east] = boundingbox.map(parseFloat);

        
        const latitudeDelta = Math.max(north - south, 0.01) * 1.5;
        const longitudeDelta = Math.max(east - west, 0.01) * 1.5;

        mapRef.current?.animateToRegion({
          latitude: parseFloat(lat),
          longitude: parseFloat(lon),
          latitudeDelta,
          longitudeDelta,
        }, 1000);
      } else {
        Alert.alert('Error', 'No se encontró la ubicación.');
      }
    } catch (error) {
      Alert.alert('Error', 'Hubo un problema al buscar el lugar.');
    }
  };

  return (
    <View style={styles.mainContainer}>
      <View style={styles.mapContainer}>
        <MapView
          ref={mapRef}
          style={styles.map}
          initialRegion={{
            latitude: 40.4168,
            longitude: -3.7038,
            latitudeDelta: 5,
            longitudeDelta: 5,
          }}
        />
      </View>

      <View style={styles.busqueda}>
        <Searchbar
          placeholder="Buscar"
          onChangeText={setSearchQuery}
          value={searchQuery}
          onSubmitEditing={() => buscar(searchQuery)}
          icon={(props) => <MaterialCommunityIcons {...props} name="magnify" />}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  mapContainer: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  busqueda: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    backgroundColor: 'transparent',
  },
});