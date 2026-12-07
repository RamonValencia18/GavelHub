import { StyleSheet } from "react-native";
import { colores } from "@/theme/colores";

export const estilosLoteFile = StyleSheet.create({
  fila: {
    flexDirection: "row",
    gap: 14,
    padding: 12,
    borderRadius: 16,
    backgroundColor: colores.blanco,
    borderWidth: 1,
    borderColor: colores.borde,
  },
  foto: {
    width: 84,
    height: 84,
    borderRadius: 12,
    backgroundColor: colores.crema,
  },
  cuerpo: { flex: 1, justifyContent: "center", gap: 4 },
  titulo: { fontSize: 16, fontWeight: "700", color: colores.navy },
  precio: { fontSize: 18, fontWeight: "700", color: colores.navy },
  detalle: { fontSize: 13, fontWeight: "400", color: colores.textoSuave },
});
