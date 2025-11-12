import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type Pokemon = {
  id: number;
  name: string;
  image: string;
  types: string[];
};

export default function App() {
  const [pokemons, setPokemons] = useState<Pokemon[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Pokemon | null>(null);

  // Mapa de cores por tipo
  const typeColors: Record<string, string> = {
    grass: "#78C850",
    fire: "#F08030",
    water: "#6890F0",
    bug: "#A8B820",
    normal: "#A8A878",
    poison: "#A040A0",
    electric: "#F8D030",
    ground: "#E0C068",
    fairy: "#EE99AC",
    fighting: "#C03028",
    psychic: "#F85888",
    rock: "#B8A038",
    ghost: "#705898",
    ice: "#98D8D8",
    dragon: "#7038F8",
    dark: "#705848",
    steel: "#B8B8D0",
    flying: "#A890F0",
  };

  useEffect(() => {
    const fetchPokemons = async () => {
      try {
        const res = await fetch("https://pokeapi.co/api/v2/pokemon?limit=40");
        const data = await res.json();

        const results = await Promise.all(
          data.results.map(async (item: any) => {
            const res = await fetch(item.url);
            const details = await res.json();
            return {
              id: details.id,
              name: details.name,
              image: details.sprites.front_default,
              types: details.types.map((t: any) => t.type.name),
            };
          })
        );

        setPokemons(results);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchPokemons();
  }, []);

  const filtered = pokemons.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#e3350d" />
        <Text style={styles.loadingText}>Carregando Pokémons...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Pokédex da Madu ❤️</Text>

      <TextInput
        style={styles.search}
        placeholder="Pesquisar Pokémon..."
        value={search}
        onChangeText={setSearch}
      />

      {selected ? (
        <View style={styles.details}>
          <Image source={{ uri: selected.image }} style={styles.detailImage} />
          <Text style={styles.detailName}>{selected.name}</Text>
          <Text style={styles.detailTypes}>
            Tipo:{" "}
            {selected.types
              .map((t) => t.charAt(0).toUpperCase() + t.slice(1))
              .join(", ")}
          </Text>

          <View style={{ flexDirection: "row", marginTop: 10 }}>
            {selected.types.map((t) => (
              <View
                key={t}
                style={[styles.typeTag, { backgroundColor: typeColors[t] }]}
              >
                <Text style={styles.typeText}>{t}</Text>
              </View>
            ))}
          </View>

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setSelected(null)}
          >
            <Text style={styles.backButtonText}>← Voltar</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.card,
                { backgroundColor: typeColors[item.types[0]] || "#eee" },
              ]}
              onPress={() => setSelected(item)}
            >
              <Image source={{ uri: item.image }} style={styles.image} />
              <Text style={styles.name}>{item.name}</Text>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fa", padding: 10 },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    color: "#e3350d",
    marginVertical: 15,
  },
  search: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
    fontSize: 16,
  },
  card: {
    flex: 1,
    margin: 5,
    borderRadius: 15,
    alignItems: "center",
    padding: 15,
    elevation: 4,
  },
  image: { width: 90, height: 90 },
  name: {
    textTransform: "capitalize",
    color: "#fff",
    fontWeight: "bold",
    marginTop: 8,
    fontSize: 16,
  },
  loading: { flex: 1, justifyContent: "center", alignItems: "center" },
  loadingText: { marginTop: 10, fontSize: 16 },
  details: { alignItems: "center", justifyContent: "center", flex: 1 },
  detailImage: { width: 150, height: 150 },
  detailName: {
    fontSize: 28,
    fontWeight: "bold",
    textTransform: "capitalize",
    marginTop: 10,
  },
  detailTypes: { fontSize: 18, color: "#555", marginVertical: 5 },
  typeTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    margin: 4,
  },
  typeText: { color: "#fff", fontWeight: "bold", textTransform: "capitalize" },
  backButton: {
    marginTop: 20,
    backgroundColor: "#e3350d",
    padding: 10,
    borderRadius: 10,
  },
  backButtonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});
