import LeafletMap from "@/components/leaflet-map";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useThemeColor } from "@/hooks/use-theme-color";
import { Picker } from "@react-native-picker/picker";
import { router } from "expo-router";
import { addDoc, collection } from "firebase/firestore";
import { useState } from "react";
import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    TextInput,
    View,
} from "react-native";
import { db } from "../../firebaseConfig";

export default function CreateScreen() {
  const [propertyType, setPropertyType] = useState("");
  const [propertyName, setPropertyName] = useState("");
  const [currency, setCurrency] = useState("");
  const [price, setPrice] = useState("");
  const [bedrooms, setBedrooms] = useState("");
  const [bathrooms, setBathrooms] = useState("");
  const [location, setLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const textColor = useThemeColor({}, "text");
  const backgroundColor = useThemeColor({}, "background");
  const primaryColor = useThemeColor({}, "primary");
  const dangerColor = "#FF3B30"; // Red color for errors
  const cardColor = useThemeColor({}, "card");
  const borderColor = useThemeColor({}, "border");

  const getStyles = () =>
    StyleSheet.create({
      container: {
        flex: 1,
        backgroundColor,
      },
      scrollContent: {
        padding: 20,
        paddingBottom: 40,
      },
      title: {
        fontSize: 28,
        fontWeight: "bold",
        marginBottom: 8,
        textAlign: "center",
        color: textColor,
      },
      subtitle: {
        fontSize: 16,
        marginBottom: 24,
        opacity: 0.7,
        textAlign: "center",
        color: textColor,
      },
      formCard: {
        borderRadius: 16,
        padding: 20,
        marginBottom: 20,
        borderWidth: 1,
        borderColor,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
        backgroundColor: cardColor,
      },
      label: {
        fontSize: 16,
        marginBottom: 8,
        marginTop: 16,
        fontWeight: "600",
        color: textColor,
      },
      pickerContainer: {
        borderWidth: 1,
        borderColor,
        borderRadius: 12,
        marginBottom: 10,
        justifyContent: "center",
        height: 55,
        overflow: "hidden",
        backgroundColor: cardColor,
      },
      picker: {
        height: 55,
        width: "100%",
        color: textColor,
      },
      input: {
        borderWidth: 1,
        borderColor,
        borderRadius: 12,
        height: 55,
        paddingHorizontal: 16,
        marginBottom: 10,
        backgroundColor: cardColor,
        fontSize: 16,
        color: textColor,
      },
      mapContainer: {
        width: "100%",
        height: 250,
        borderRadius: 12,
        marginBottom: 16,
        borderWidth: 1,
        borderColor,
      },
      map: {
        flex: 1,
      },
      locationCard: {
        borderRadius: 12,
        padding: 16,
        marginBottom: 20,
        borderWidth: 1,
        borderColor,
        backgroundColor: cardColor,
      },
      coordinatesText: {
        fontSize: 14,
        opacity: 0.8,
        textAlign: "center",
        color: textColor,
      },
      buttonContainer: {
        marginTop: 20,
      },
      submitButton: {
        borderRadius: 12,
        height: 55,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: primaryColor,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 3,
      },
      submitButtonText: {
        color: "#FFFFFF",
        fontSize: 18,
        fontWeight: "600",
      },
      errorText: {
        fontSize: 14,
        marginTop: 4,
        marginBottom: 8,
        color: dangerColor,
      },
      validationSummary: {
        fontSize: 14,
        textAlign: "center",
        marginTop: 12,
        fontWeight: "500",
        color: dangerColor,
      },
    });

  const styles = getStyles();

  const resetForm = () => {
    setPropertyType("");
    setPropertyName("");
    setCurrency("");
    setPrice("");
    setBedrooms("");
    setBathrooms("");
    setLocation(null);
    setErrors({});
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!propertyType.trim()) {
      newErrors.propertyType = "Property type is required";
    }

    if (!propertyName.trim()) {
      newErrors.propertyName = "Property name is required";
    }

    if (!currency.trim()) {
      newErrors.currency = "Currency is required";
    }

    if (!price.trim()) {
      newErrors.price = "Price is required";
    } else if (Number(price) <= 0) {
      newErrors.price = "Price must be greater than 0";
    }

    if (!bedrooms.trim()) {
      newErrors.bedrooms = "Number of bedrooms is required";
    } else if (Number(bedrooms) < 0) {
      newErrors.bedrooms = "Bedrooms cannot be negative";
    }

    if (!bathrooms.trim()) {
      newErrors.bathrooms = "Number of bathrooms is required";
    } else if (Number(bathrooms) < 0) {
      newErrors.bathrooms = "Bathrooms cannot be negative";
    }

    if (!location) {
      newErrors.location = "Please select a location on the map";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    const listingData = {
      propertyType,
      propertyName,
      currency,
      price: Number(price),
      bedrooms: Number(bedrooms),
      bathrooms: Number(bathrooms),
      location,
      createdAt: new Date(),
    };

    console.log("Trying to save:", listingData);

    try {
      const docRef = await addDoc(collection(db, "listings"), listingData);

      console.log("Saved with ID:", docRef.id);

      resetForm();

      Alert.alert("Success", "Listing added successfully", [
        {
          text: "Go to Explore",
          onPress: () => router.push("/explore"),
        },
        {
          text: "Stay Here",
          style: "cancel",
        },
      ]);
    } catch (error) {
      console.log("Firebase error:", error);
      Alert.alert("Error", "Failed to add listing");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ThemedText style={styles.title}>List Your Property</ThemedText>
        <ThemedText style={styles.subtitle}>
          Join our premium property network
        </ThemedText>

        <View style={[styles.formCard, { backgroundColor }]}>
          <ThemedText style={styles.label}>Property Type *</ThemedText>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={propertyType}
              onValueChange={(itemValue: string) => {
                setPropertyType(itemValue);
                if (errors.propertyType) {
                  setErrors((prev) => ({ ...prev, propertyType: "" }));
                }
              }}
              style={[
                styles.picker,
                { color: textColor },
                errors.propertyType && {
                  borderColor: dangerColor,
                  borderWidth: 1,
                },
              ]}
              dropdownIconColor={textColor}
            >
              <Picker.Item label="Select Property Type" value="" />
              <Picker.Item label="🏠 Home" value="Home" />
              <Picker.Item label="🏢 Apartment" value="Apartment" />
              <Picker.Item label="🌱 Land" value="Land" />
              <Picker.Item label="🌾 Farm" value="Farm" />
              <Picker.Item label="🏬 Floor" value="Floor" />
            </Picker>
          </View>
          {errors.propertyType && (
            <ThemedText style={[styles.errorText, { color: dangerColor }]}>
              {errors.propertyType}
            </ThemedText>
          )}

          <ThemedText style={styles.label}>Currency *</ThemedText>
          <View
            style={[
              styles.pickerContainer,
              errors.currency && { borderColor: dangerColor },
            ]}
          >
            <Picker
              selectedValue={currency}
              onValueChange={(itemValue: string) => {
                setCurrency(itemValue);
                if (errors.currency) {
                  setErrors((prev) => ({ ...prev, currency: "" }));
                }
              }}
              style={[styles.picker, { color: textColor }]}
              dropdownIconColor={textColor}
            >
              <Picker.Item label="Select Currency" value="" />
              <Picker.Item label="Syrian Pound (SYP)" value="SYP" />
              {/* <Picker.Item label="Kuwaiti Dinar (KWD)" value="KWD" /> */}
              <Picker.Item label="US Dollar (USD)" value="USD" />
            </Picker>
          </View>
          {errors.currency && (
            <ThemedText style={[styles.errorText, { color: dangerColor }]}>
              {errors.currency}
            </ThemedText>
          )}

          <ThemedText style={styles.label}>Price *</ThemedText>
          <TextInput
            placeholder="Enter price "
            placeholderTextColor="#999"
            style={[
              styles.input,
              { color: textColor },
              errors.price && { borderColor: dangerColor, borderWidth: 1 },
            ]}
            keyboardType="numeric"
            value={price}
            onChangeText={(text) => {
              setPrice(text);
              if (errors.price) {
                setErrors((prev) => ({ ...prev, price: "" }));
              }
            }}
          />
          {errors.price && (
            <ThemedText style={[styles.errorText, { color: dangerColor }]}>
              {errors.price}
            </ThemedText>
          )}

          <ThemedText style={styles.label}>Bedrooms *</ThemedText>
          <TextInput
            placeholder="Number of bedrooms "
            placeholderTextColor="#999"
            style={[
              styles.input,
              { color: textColor },
              errors.bedrooms && { borderColor: dangerColor, borderWidth: 1 },
            ]}
            keyboardType="numeric"
            value={bedrooms}
            onChangeText={(text) => {
              setBedrooms(text);
              if (errors.bedrooms) {
                setErrors((prev) => ({ ...prev, bedrooms: "" }));
              }
            }}
          />
          {errors.bedrooms && (
            <ThemedText style={[styles.errorText, { color: dangerColor }]}>
              {errors.bedrooms}
            </ThemedText>
          )}

          <ThemedText style={styles.label}>Bathrooms *</ThemedText>
          <TextInput
            placeholder="Number of bathrooms"
            placeholderTextColor="#999"
            style={[
              styles.input,
              { color: textColor },
              errors.bathrooms && { borderColor: dangerColor, borderWidth: 1 },
            ]}
            keyboardType="numeric"
            value={bathrooms}
            onChangeText={(text) => {
              setBathrooms(text);
              if (errors.bathrooms) {
                setErrors((prev) => ({ ...prev, bathrooms: "" }));
              }
            }}
          />
          {errors.bathrooms && (
            <ThemedText style={[styles.errorText, { color: dangerColor }]}>
              {errors.bathrooms}
            </ThemedText>
          )}
        </View>

        <View style={[styles.formCard, { backgroundColor }]}>
          <ThemedText style={styles.label}>
            Location * (Tap on map to select)
          </ThemedText>
          <View
            style={[
              styles.mapContainer,
              errors.location && { borderColor: dangerColor, borderWidth: 2 },
            ]}
          >
            <LeafletMap
              initialRegion={{
                latitude: 34.8021,
                longitude: 38.9968,
                latitudeDelta: 10,
                longitudeDelta: 10,
              }}
              onMapPress={(coordinate) => {
                console.log(
                  "Create screen: Map pressed with coordinate:",
                  coordinate,
                );
                console.log("Coordinate type:", typeof coordinate);
                console.log("Coordinate keys:", Object.keys(coordinate));
                setLocation(coordinate);
                if (errors.location) {
                  setErrors((prev) => ({ ...prev, location: "" }));
                }
                console.log("Location state updated to:", coordinate);
              }}
              listings={
                location
                  ? [
                      {
                        id: "selected-location",
                        propertyType: "Selected Location",
                        currency: "",
                        price: 0,
                        bedrooms: 0,
                        bathrooms: 0,
                        location: location,
                      },
                    ]
                  : []
              }
            />
          </View>
          {errors.location && (
            <ThemedText style={[styles.errorText, { color: dangerColor }]}>
              {errors.location}
            </ThemedText>
          )}

          {location && (
            <View style={styles.locationCard}>
              <ThemedText style={styles.coordinatesText}>
                📍 Selected Location: {location.latitude?.toFixed(5)},{" "}
                {location.longitude?.toFixed(5)}
              </ThemedText>
              <ThemedText
                style={[styles.coordinatesText, { fontSize: 12, opacity: 0.7 }]}
              >
                Debug: {JSON.stringify(location)}
              </ThemedText>
            </View>
          )}
        </View>

        <View style={styles.buttonContainer}>
          <Pressable
            style={[
              styles.submitButton,
              {
                backgroundColor: primaryColor,
                opacity: loading || Object.keys(errors).length > 0 ? 0.6 : 1,
              },
            ]}
            onPress={handleSubmit}
            disabled={loading || Object.keys(errors).length > 0}
          >
            <ThemedText style={styles.submitButtonText}>
              {loading ? "Creating Listing..." : "🚀 Create "}
            </ThemedText>
          </Pressable>

          {Object.keys(errors).length > 0 && (
            <ThemedText
              style={[styles.validationSummary, { color: dangerColor }]}
            >
              Please complete all required fields and select a location on the
              map
            </ThemedText>
          )}
        </View>
      </ScrollView>
    </ThemedView>
  );
}
