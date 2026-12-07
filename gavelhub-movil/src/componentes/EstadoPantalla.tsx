import { estilosEstadoPantalla } from "@/app/estilos/EstadoPantalla.styles";
import { View, Text, Pressable, ActivityIndicator } from "react-native";
import { colores } from "../theme/colores";

interface EstadoPantallaProps {
  tipo: "cargando" | "error" | "vacio";
  titulo?: string;
  mensaje?: string;
  textoBoton?: string;
  onPressBoton?: () => void;
}

export function EstadoPantalla({
  tipo,
  titulo,
  mensaje,
  textoBoton,
  onPressBoton,
}: EstadoPantallaProps) {
  return <View style={estilosEstadoPantalla.contenedor}>
    {tipo === "cargando" && <ActivityIndicator size="large" color={colores.dorado} />}
    {titulo && <Text style={[estilosEstadoPantalla.titulo, tipo === "error" && estilosEstadoPantalla.error]}>{titulo}</Text>}
    {mensaje && <Text style={estilosEstadoPantalla.mensaje}>{mensaje}</Text>}
    {textoBoton && onPressBoton && <Pressable style={estilosEstadoPantalla.boton} onPress={onPressBoton}>
      <Text style={estilosEstadoPantalla.textoBoton}>{textoBoton}</Text>
    </Pressable>}
  </View>;
}
