/**
 * @fileoverview Not found screen.
 * Self-contained: styles, assets, and data are local to this screen.
 */

import { Link } from "expo-router";
import Title from "expo-router/head";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import LogoGray from "../../svg/calico-corner_logo_gray_1024x1024.svg";

/**
 * Render the 404 view.
 *
 * @returns Not found view.
 */
export default function NotFoundScreen() {
  const { width } = useWindowDimensions();
  const horizontal = width >= 900;

  return (
    <SafeAreaView style={styles.safe}>
      <Title>
        <title>{`404 - ${process.env.EXPO_PUBLIC_NAME}`}</title>
      </Title>
      <View style={[styles.hero, horizontal ? styles.heroHorizontal : styles.heroVertical]}>
        <View style={{ height: horizontal ? 140 : 96, width: horizontal ? 140 : 96 }}>
          <LogoGray width={horizontal ? 140 : 96} height={horizontal ? 140 : 96} />
        </View>
        <View style={[styles.content, horizontal && styles.contentHorizontal]}>
          <Text style={styles.headline}>404</Text>
          <Text style={styles.message}>The requested URL was not found.</Text>
          <Link asChild href="/">
            <Pressable style={styles.button}>
              <Text style={styles.buttonText}>Back home</Text>
            </Pressable>
          </Link>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { backgroundColor: "#FAFAFA", flex: 1 },
  hero: { flex: 1, gap: 16, justifyContent: "center" },
  heroHorizontal: { alignItems: "center", flexDirection: "row" },
  heroVertical: { alignItems: "center" },
  content: { alignItems: "center", gap: 12 },
  contentHorizontal: { alignItems: "flex-start" },
  headline: { color: "#212121", fontFamily: "Outfit_400Regular", fontSize: 40 },
  message: { color: "#757575", fontFamily: "Outfit_400Regular", fontSize: 15, textAlign: "center" },
  button: { alignItems: "center", backgroundColor: "#F47B20", borderRadius: 999, paddingHorizontal: 16, paddingVertical: 12 },
  buttonText: { color: "#FAFAFA", fontFamily: "Outfit_500Medium", fontSize: 15 },
});
