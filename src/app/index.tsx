/**
 * @fileoverview Home screen - the first view in the prototype.
 * Mobile-first: the same elements are rendered at every size; breakpoints
 * only change visibility and styles.
 */

import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { Link } from "expo-router";
import { useWindowDimensions, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Logo from "../../svg/calico-corner_logo_1024x1024.svg";

const socials = [
  { icon: "instagram", label: "Instagram", url: "https://instagram.com" },
  { icon: "x-twitter", label: "X", url: "https://x.com" },
  { icon: "tiktok", label: "TikTok", url: "https://tiktok.com" },
] as const;

/**
 * Render the Home screen.
 *
 * @returns Home view.
 */
export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const wide = width >= 900;
  const wordmark = (
    <Text style={styles.wordmark}>
      <Text style={styles.orange}>C</Text>alico Corner
    </Text>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={[styles.header, wide && styles.headerWide]}>
        <Pressable
          accessibilityLabel="Menu"
          accessibilityRole="button"
          onPress={() => undefined}
          style={[styles.menuButton, wide && styles.hidden]}
        >
          <FontAwesome6 color="#212121" name="bars" size={24} />
        </Pressable>

        <Link asChild href="/">
          <Pressable
            accessibilityLabel="Calico Corner home"
            accessibilityRole="link"
            style={StyleSheet.flatten([styles.brand, !wide && styles.mobileBrand])}
          >
            <View style={[styles.headerMark, !wide && styles.hidden]}>
              <Logo width={48} height={48} />
            </View>
            {wordmark}
          </Pressable>
        </Link>

        <View style={[styles.nav, !wide && styles.hidden]}>
          <Pressable style={styles.link} onPress={() => undefined}>
            <Text style={styles.linkText}>Menu</Text>
          </Pressable>
          <Pressable style={styles.signIn} onPress={() => undefined}>
            <Text style={styles.signInText}>Sign in</Text>
          </Pressable>
        </View>
      </View>

      <View style={[styles.main, wide && styles.mainWide]}>
        <View style={[styles.pane, wide && styles.logoPaneWide]}>
          <View style={[styles.heroMark, wide && styles.heroMarkWide]}>
            <Logo width={wide ? 360 : 240} height={wide ? 360 : 240} />
          </View>
        </View>

        <View style={[styles.pane, wide && styles.textPaneWide]}>
          <View style={[styles.heroContainer, wide && styles.heroContainerWide]}>
            <View style={[styles.heroText, wide && styles.heroTextWide]}>
              <Text style={[styles.headline, wide && styles.headlineLeft]}>
                <Text style={styles.orange}>C</Text>alico Corner
              </Text>
              <Text style={[styles.tagline, wide && styles.taglineLeft]}>
                Your daily dose of cat and coffee.
              </Text>
              <View style={styles.socials}>
                {socials.map((social) => (
                  <Link asChild href={social.url} key={social.label}>
                    <Pressable
                      accessibilityLabel={social.label}
                      accessibilityRole="link"
                      style={styles.social}
                    >
                      <FontAwesome6 color="#212121" name={social.icon} size={24} />
                    </Pressable>
                  </Link>
                ))}
              </View>
              <Text style={[styles.copyright, wide && styles.copyrightLeft]}>
                © 2026 • Calico Corner
              </Text>
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { backgroundColor: "#FAFAFA", flex: 1 },
  hidden: { display: "none" },
  header: { alignItems: "center", flexDirection: "row", gap: 12, justifyContent: "flex-start", padding: 16 },
  headerWide: { justifyContent: "space-between" },
  menuButton: { alignItems: "center", height: 40, justifyContent: "center", width: 40 },
  brand: { alignItems: "center", flexDirection: "row", gap: 8 },
  headerMark: { height: 48, width: 48 },
  wordmark: { color: "#212121", fontFamily: "Outfit_500Medium", fontSize: 20, textAlign: "left" },
  orange: { color: "#F47B20" },
  nav: { alignItems: "center", flexDirection: "row", gap: 12 },
  link: { paddingHorizontal: 12, paddingVertical: 8 },
  linkText: { color: "#212121", fontFamily: "Outfit_500Medium", fontSize: 15 },
  signIn: { backgroundColor: "#F47B20", borderRadius: 999, paddingHorizontal: 16, paddingVertical: 8 },
  signInText: { color: "#FAFAFA", fontFamily: "Outfit_500Medium", fontSize: 15 },
  mobileBrand: { paddingVertical: 4 },
  main: { alignItems: "center", flex: 1, flexDirection: "column", gap: 48, justifyContent: "center", padding: 24 },
  // Reversing the DOM order places the hero text left and the logo right.
  mainWide: { flexDirection: "row-reverse", gap: 32, justifyContent: "flex-start" },
  pane: { alignItems: "center" },
  // The logo pane is visually right on wide screens.
  logoPaneWide: { alignItems: "flex-start", flex: 1 },
  // The intro pane is visually left on wide screens; its inner container is centered.
  textPaneWide: { alignItems: "center", flex: 1 },
  heroContainer: { alignItems: "center", width: "100%" },
  heroContainerWide: { alignItems: "flex-start", maxWidth: 360 },
  heroMark: { height: 240, width: 240 },
  heroMarkWide: { height: 360, width: 360 },
  heroText: { alignItems: "center", gap: 12 },
  heroTextWide: { alignItems: "flex-start", width: "100%" },
  headline: { color: "#212121", fontFamily: "Outfit_400Regular", fontSize: 40, lineHeight: 44, textAlign: "center" },
  headlineLeft: { textAlign: "left" },
  tagline: { color: "#757575", fontFamily: "Outfit_500Medium", fontSize: 20, textAlign: "center" },
  taglineLeft: { textAlign: "left" },
  socials: { flexDirection: "row", gap: 8 },
  social: { alignItems: "center", height: 32, justifyContent: "center", width: 32 },
  copyright: { color: "#757575", fontFamily: "Outfit_400Regular", fontSize: 13, textAlign: "center" },
  copyrightLeft: { textAlign: "left" },
});
