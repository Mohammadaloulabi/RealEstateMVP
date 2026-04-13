import LeafletMap from "@/components/leaflet-map";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useThemeColor } from "@/hooks/use-theme-color";
import { router } from "expo-router";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { db } from "../../firebaseConfig";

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

export default function MapScreen() {
  const [listings, setListings] = useState<Listing[]>([]);

  const primaryColor = useThemeColor({}, "primary");

  useEffect(() => {
    const listingsRef = collection(db, "listings");
    const listingsQuery = query(listingsRef, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      listingsQuery,
      (snapshot) => {
        const data: Listing[] = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...(doc.data() as Omit<Listing, "id">),
        }));

        setListings(data);
      },
      (error) => {
        console.log("Error fetching listings for map:", error);
      },
    );

    return () => unsubscribe();
  }, []);

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText style={styles.title}>Property Map</ThemedText>
        <ThemedText style={styles.subtitle}>
          Discover properties in your area
        </ThemedText>
      </View>

      <View style={styles.mapContainer}>
        <LeafletMap
          listings={listings}
          initialRegion={{
            latitude:
              listings.length > 0 && listings[0].location
                ? listings[0].location.latitude
                : 34.8021,
            longitude:
              listings.length > 0 && listings[0].location
                ? listings[0].location.longitude
                : 38.9968,
            latitudeDelta: 10,
            longitudeDelta: 10,
          }}
          onMarkerPress={(listingId) =>
            router.push({
              pathname: "/property/[id]",
              params: { id: listingId },
            })
          }
        />
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    opacity: 0.7,
    textAlign: "center",
  },
  mapContainer: {
    flex: 1,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E1E8ED",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  map: {
    flex: 1,
    borderRadius: 16,
  },
  legend: {
    marginTop: 20,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E1E8ED",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  legendTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
    textAlign: "center",
  },
  legendItems: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  legendItem: {
    alignItems: "center",
  },
  legendIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
  },
  legendText: {
    fontSize: 12,
    opacity: 0.8,
  },
});
