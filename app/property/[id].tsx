import LeafletMap from "@/components/leaflet-map";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useThemeColor } from "@/hooks/use-theme-color";
import { router, useLocalSearchParams } from "expo-router";
import { doc, getDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    View,
} from "react-native";
import { db } from "../../firebaseConfig";

type Listing = {
  propertyType: string;
  currency: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  location?: {
    latitude: number;
    longitude: number;
  };
};

export default function PropertyDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);

  const backgroundColor = useThemeColor({}, "background");
  const primaryColor = useThemeColor({}, "primary");

  useEffect(() => {
    const fetchListing = async () => {
      if (!id) return;

      try {
        const docRef = doc(db, "listings", id);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setListing(docSnap.data() as Listing);
        } else {
          setListing(null);
        }
      } catch (error) {
        console.log("Error fetching property details:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchListing();
  }, [id]);

  if (loading) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator size="large" />
      </ThemedView>
    );
  }

  if (!listing) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText style={styles.notFoundText}>Property not found</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <ThemedText style={styles.title}>
            {listing.propertyType} Details
          </ThemedText>
          <ThemedText style={styles.price}>
            {listing.price} {listing.currency}
          </ThemedText>
        </View>

        <View style={[styles.card, { backgroundColor }]}>
          <ThemedText style={styles.sectionTitle}>
            Property Information
          </ThemedText>

          <View style={styles.infoGrid}>
            <View style={styles.infoItem}>
              <IconSymbol
                name="bed.double.fill"
                size={24}
                color={primaryColor}
              />
              <View style={styles.infoContent}>
                <ThemedText style={styles.infoLabel}>Bedrooms</ThemedText>
                <ThemedText style={styles.infoValue}>
                  {listing.bedrooms}
                </ThemedText>
              </View>
            </View>

            <View style={styles.infoItem}>
              <IconSymbol name="shower.fill" size={24} color={primaryColor} />
              <View style={styles.infoContent}>
                <ThemedText style={styles.infoLabel}>Bathrooms</ThemedText>
                <ThemedText style={styles.infoValue}>
                  {listing.bathrooms}
                </ThemedText>
              </View>
            </View>

            <View style={styles.infoItem}>
              <IconSymbol
                name="dollarsign.circle.fill"
                size={24}
                color={primaryColor}
              />
              <View style={styles.infoContent}>
                <ThemedText style={styles.infoLabel}>Price</ThemedText>
                <ThemedText style={styles.infoValue}>
                  {listing.price} {listing.currency}
                </ThemedText>
              </View>
            </View>

            <View style={styles.infoItem}>
              <IconSymbol
                name="building.2.fill"
                size={24}
                color={primaryColor}
              />
              <View style={styles.infoContent}>
                <ThemedText style={styles.infoLabel}>Type</ThemedText>
                <ThemedText style={styles.infoValue}>
                  {listing.propertyType}
                </ThemedText>
              </View>
            </View>
          </View>
        </View>

        {listing.location && (
          <View style={[styles.card, { backgroundColor }]}>
            <ThemedText style={styles.sectionTitle}>Location</ThemedText>

            <View style={styles.locationInfo}>
              <IconSymbol name="location.fill" size={20} color={primaryColor} />
              <View style={styles.locationText}>
                <ThemedText style={styles.locationLabel}>
                  Coordinates
                </ThemedText>
                <ThemedText style={styles.locationValue}>
                  {listing.location.latitude.toFixed(5)},{" "}
                  {listing.location.longitude.toFixed(5)}
                </ThemedText>
              </View>
            </View>

            <View style={styles.mapContainer}>
              <LeafletMap
                listings={
                  listing.location
                    ? [
                        {
                          id: id || "",
                          propertyType: listing.propertyType,
                          currency: listing.currency,
                          price: listing.price,
                          bedrooms: listing.bedrooms,
                          bathrooms: listing.bathrooms,
                          location: listing.location,
                        },
                      ]
                    : []
                }
                initialRegion={{
                  latitude: listing.location.latitude,
                  longitude: listing.location.longitude,
                  latitudeDelta: 0.01,
                  longitudeDelta: 0.01,
                }}
                interactive={false}
              />
            </View>
          </View>
        )}

        <View style={styles.actions}>
          <Pressable
            style={[styles.actionButton, { backgroundColor: primaryColor }]}
            onPress={() => router.back()}
          >
            <IconSymbol name="arrow.left" size={20} color="#FFFFFF" />
            <ThemedText style={styles.actionButtonText}>
              Back to Listings
            </ThemedText>
          </Pressable>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 24,
    alignItems: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 8,
  },
  price: {
    fontSize: 24,
    fontWeight: "700",
    color: "#2D5F6F",
  },
  card: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#E1E8ED",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 16,
  },
  infoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  infoItem: {
    width: "48%",
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  infoContent: {
    marginLeft: 12,
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    opacity: 0.7,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: "600",
  },
  locationInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  locationText: {
    marginLeft: 8,
    flex: 1,
  },
  locationLabel: {
    fontSize: 14,
    opacity: 0.7,
  },
  locationValue: {
    fontSize: 16,
    fontWeight: "500",
  },
  mapContainer: {
    width: "100%",
    height: 200,
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E1E8ED",
  },
  map: {
    flex: 1,
  },
  actions: {
    marginTop: 20,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  actionButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  notFoundText: {
    fontSize: 18,
  },
});
