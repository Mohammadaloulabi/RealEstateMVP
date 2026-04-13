import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useThemeColor } from "@/hooks/use-theme-color";
import { router } from "expo-router";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
    Dimensions,
    NativeScrollEvent,
    NativeSyntheticEvent,
    Pressable,
    RefreshControl,
    ScrollView,
    StyleSheet,
    View,
} from "react-native";
import { db } from "../../firebaseConfig";

const { width } = Dimensions.get("window");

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

export default function HomeScreen() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);

  const primaryColor = useThemeColor({}, "primary");
  const cardColor = useThemeColor({}, "card");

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

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const currentPage = Math.floor(contentOffsetX / width);
    setCurrentIndex(currentPage);
  };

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

  const renderSliderItem = ({ item }: { item: Listing }) => (
    <Pressable
      style={[styles.sliderCard, { backgroundColor: cardColor }]}
      onPress={() =>
        router.push({
          pathname: "/property/[id]",
          params: { id: item.id },
        })
      }
    >
      <View style={styles.sliderCardContent}>
        <View style={[styles.propertyBadge, { backgroundColor: primaryColor }]}>
          <IconSymbol
            name={getPropertyIcon(item.propertyType)}
            size={28}
            color="#FFFFFF"
          />
        </View>

        <View style={styles.sliderInfoSection}>
          <ThemedText style={styles.propertyType}>
            {item.propertyType}
          </ThemedText>
          <ThemedText style={[styles.sliderPrice, { color: primaryColor }]}>
            {item.price} {item.currency}
          </ThemedText>

          <View style={styles.sliderDetails}>
            <View style={styles.detailBadge}>
              <IconSymbol
                name="bed.double.fill"
                size={14}
                color={primaryColor}
              />
              <ThemedText style={styles.detailBadgeText}>
                {item.bedrooms}
              </ThemedText>
            </View>
            <View style={styles.detailBadge}>
              <IconSymbol name="shower.fill" size={14} color={primaryColor} />
              <ThemedText style={styles.detailBadgeText}>
                {item.bathrooms}
              </ThemedText>
            </View>
          </View>

          {item.location && (
            <View style={styles.locationInfo}>
              <IconSymbol name="location.fill" size={12} color={primaryColor} />
              <ThemedText style={styles.locationTextSmall}>
                {item.location.latitude.toFixed(2)},{" "}
                {item.location.longitude.toFixed(2)}
              </ThemedText>
            </View>
          )}
        </View>

        <View style={styles.viewDetailsAction}>
          <Pressable
            style={[styles.actionButton, { backgroundColor: primaryColor }]}
            onPress={() =>
              router.push({
                pathname: "/property/[id]",
                params: { id: item.id },
              })
            }
          >
            <ThemedText style={styles.actionButtonText}>View</ThemedText>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );

  const renderPaginationDots = () => (
    <View style={styles.paginationContainer}>
      {listings.map((_, index) => (
        <View
          key={index}
          style={[
            styles.dot,
            {
              backgroundColor:
                index === currentIndex ? primaryColor : "#D0D0D0",
              width: index === currentIndex ? 24 : 8,
            },
          ]}
        />
      ))}
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.headerSection}>
          <View
            style={[styles.heroBackground, { backgroundColor: primaryColor }]}
          >
            <IconSymbol name="house.fill" size={50} color="#FFFFFF" />
            <ThemedText style={styles.heroTitle}>EstateFinder</ThemedText>
            <ThemedText style={styles.heroSubtitle}>
              Discover Your Perfect Home
            </ThemedText>
          </View>
        </View>

        {listings.length > 0 ? (
          <>
            <ThemedText style={styles.sliderTitle}>
              Available Properties
            </ThemedText>

            <ScrollView
              ref={scrollViewRef}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onScroll={handleScroll}
              scrollEventThrottle={16}
              style={styles.sliderContainer}
              contentContainerStyle={styles.sliderContent}
            >
              {listings.map((item) => (
                <View key={item.id} style={{ width }}>
                  {renderSliderItem({ item })}
                </View>
              ))}
            </ScrollView>

            {renderPaginationDots()}

            <View style={styles.statsSection}>
              <View style={[styles.statCard, { backgroundColor: cardColor }]}>
                <IconSymbol
                  name="building.2.fill"
                  size={32}
                  color={primaryColor}
                />
                <ThemedText style={styles.statNumber}>
                  {listings.length}
                </ThemedText>
                <ThemedText style={styles.statLabel}>Listings</ThemedText>
              </View>
              <View style={[styles.statCard, { backgroundColor: cardColor }]}>
                <IconSymbol
                  name="location.fill"
                  size={32}
                  color={primaryColor}
                />
                <ThemedText style={styles.statNumber}>50+</ThemedText>
                <ThemedText style={styles.statLabel}>Locations</ThemedText>
              </View>
            </View>
          </>
        ) : (
          <ThemedText style={styles.emptyText}>
            No properties available
          </ThemedText>
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  headerSection: {
    marginBottom: 30,
  },
  heroBackground: {
    paddingVertical: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginTop: 12,
    marginBottom: 4,
  },
  heroSubtitle: {
    fontSize: 16,
    color: "#FFFFFF",
    opacity: 0.9,
  },
  sliderContainer: {
    height: 400,
    marginHorizontal: 0,
  },
  sliderContent: {
    alignItems: "center",
  },
  sliderTitle: {
    fontSize: 22,
    fontWeight: "bold",
    marginHorizontal: 20,
    marginBottom: 16,
  },
  sliderCard: {
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: "#E1E8ED",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  sliderCardContent: {
    gap: 16,
  },
  propertyBadge: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
  },
  sliderInfoSection: {
    gap: 12,
  },
  propertyType: {
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
  },
  sliderPrice: {
    fontSize: 28,
    fontWeight: "800",
    textAlign: "center",
  },
  sliderDetails: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 16,
  },
  detailBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(45, 95, 111, 0.1)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  detailBadgeText: {
    fontWeight: "600",
    fontSize: 14,
  },
  locationInfo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  locationTextSmall: {
    fontSize: 12,
    opacity: 0.7,
    fontWeight: "500",
  },
  viewDetailsAction: {
    paddingTop: 8,
  },
  actionButton: {
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  actionButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 16,
  },
  paginationContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    marginVertical: 24,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  statsSection: {
    flexDirection: "row",
    marginHorizontal: 20,
    gap: 16,
    marginTop: 16,
  },
  statCard: {
    flex: 1,
    paddingVertical: 20,
    paddingHorizontal: 16,
    borderRadius: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E1E8ED",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: "700",
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    opacity: 0.6,
    marginTop: 4,
  },
  emptyText: {
    textAlign: "center",
    marginTop: 50,
    opacity: 0.5,
    fontSize: 16,
  },
});
