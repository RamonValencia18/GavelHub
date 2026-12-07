import { colores } from '@/theme/colores';
import {
  Pressable,
  StyleSheet,
} from "react-native";

export const estilosEstadoPantalla = StyleSheet.create({
  contenedor: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: 32,
  },
  titulo: {
    fontSize: 18,
    fontWeight: "700",
    color: colores.navy,
    textAlign: "center",
  },
  error: { color: colores.rojo },
  mensaje: { fontSize: 15, color: colores.textoSuave, textAlign: "center" },
  boton: {
    marginTop: 8,
    minHeight: 48,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: colores.navy,
    justifyContent: "center",
  },
  textoBoton: { color: colores.blanco, fontSize: 16, fontWeight: "600" },
});