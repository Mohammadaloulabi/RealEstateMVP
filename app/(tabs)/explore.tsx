import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useThemeColor } from "@/hooks/use-theme-color";
import { router } from "expo-router";
import {
    collection,
    getDocs,
    onSnapshot,
    orderBy,
    query,
} from "firebase/firestore";
import { useCallback, useEffect, useState } from "react";
import {
    FlatList,
    Pressable,
    RefreshControl,
    StyleSheet,
    View,
} from "react-native";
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

export default function ExploreScreen() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const backgroundColor = useThemeColor({}, "background");
  const cardColor = useThemeColor({}, "card");
  const textColor = useThemeColor({}, "text");
  const tintColor = useThemeColor({}, "tint");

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
        console.log("Error fetching listings:", error);
      },
    );

    return () => unsubscribe();
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);

    try {
      const listingsRef = collection(db, "listings");
      const listingsQuery = query(listingsRef, orderBy("createdAt", "desc"));
      const snapshot = await getDocs(listingsQuery);

      const data: Listing[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<Listing, "id">),
      }));

      setListings(data);
    } catch (error) {
      console.log("Error refreshing listings:", error);
    } finally {
      setRefreshing(false);
    }
  }, []);

  const renderItem = ({ item }: { item: Listing }) => {
    const getPropertyIcon = (type: string) => {
      switch (type) {
        case "Home":
          return "house.fill";
        case "Apartment":
          return "building.2.fill";
        case "Land":
          return "leaf.fill";
        case "Farm":
          return "tree.fill";
        case "Floor":
          return "stairs";
        default:
          return "house.fill";
      }
    };

    return (
      <Pressable
        style={[styles.card, { backgroundColor: cardColor }]}
        onPress={() =>
          router.push({
            pathname: "/property/[id]",
            params: { id: item.id },
          })
        }
      >
        <View style={styles.cardHeader}>
          <View style={styles.propertyIconContainer}>
            <IconSymbol
              name={getPropertyIcon(item.propertyType)}
              size={24}
              color={tintColor}
            />
          </View>
          <View style={styles.titleContainer}>
            <ThemedText style={styles.cardTitle}>
              {item.propertyType}
            </ThemedText>
            <ThemedText style={[styles.priceText, { color: tintColor }]}>
              {item.price} {item.currency}
            </ThemedText>
          </View>
        </View>

        <View style={styles.detailsContainer}>
          <View style={styles.detailRow}>
            <IconSymbol name="bed.double.fill" size={16} color={textColor} />
            <ThemedText style={styles.detailText}>
              {item.bedrooms} beds
            </ThemedText>
            <IconSymbol name="shower.fill" size={16} color={textColor} />
            <ThemedText style={styles.detailText}>
              {item.bathrooms} baths
            </ThemedText>
          </View>
          {item.location && (
            <View style={styles.locationRow}>
              <IconSymbol name="location.fill" size={16} color={tintColor} />
              <ThemedText style={styles.locationText}>
                {item.location.latitude.toFixed(2)},{" "}
                {item.location.longitude.toFixed(2)}
              </ThemedText>
            </View>
          )}
        </View>

        <View style={styles.cardFooter}>
          <ThemedText style={[styles.viewDetailsText, { color: tintColor }]}>
            Tap to view details →
          </ThemedText>
        </View>
      </Pressable>
    );
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText style={styles.title}>Explore Listings</ThemedText>

      <ThemedText style={styles.subtitle}>
        Total active listings: {listings.length}
      </ThemedText>

      <FlatList
        data={listings}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <ThemedText style={styles.emptyText}>No listings found</ThemedText>
        }
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 20,
    opacity: 0.7,
    textAlign: "center",
  },
  listContent: {
    paddingBottom: 20,
  },
  card: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E1E8ED",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  propertyIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(45, 95, 111, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  titleContainer: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 4,
  },
  priceText: {
    fontSize: 18,
    fontWeight: "700",
  },
  detailsContainer: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    marginLeft: 4,
    marginRight: 16,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  locationText: {
    fontSize: 14,
    marginLeft: 4,
    opacity: 0.8,
  },
  cardFooter: {
    alignItems: "flex-end",
  },
  viewDetailsText: {
    fontSize: 14,
    fontWeight: "600",
  },
  emptyText: {
    textAlign: "center",
    marginTop: 50,
    opacity: 0.5,
    fontSize: 16,
  },
});
