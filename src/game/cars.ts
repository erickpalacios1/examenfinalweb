export const categories = ["Muscle", "JDM", "Supercars", "Off-road"] as const;
export type Category = (typeof categories)[number];
export type Rarity = "Común" | "Raro" | "Épico" | "Legendario";
export type Car = {
  id: number; name: string; category: Category; rarity: Rarity;
  speed: number; acceleration: number; durability: number;
  price: number; color: string; description: string;
};

function car(id: number, name: string, category: Category, rarity: Rarity, speed: number, acceleration: number, durability: number, price: number, color: string, description: string): Car {
  return { id, name, category, rarity, speed, acceleration, durability, price, color, description };
}

export const cars = [
  car(1, "Classic Muscle", "Muscle", "Común", 72, 66, 82, 0, "#f57b32", "Cofre largo, líneas rectas y el empuje de un clásico de garaje."),
  car(2, "V8 Thunder", "Muscle", "Raro", 81, 76, 79, 260, "#e34843", "Un cupé ancho que gana velocidad en las rectas."),
  car(3, "Black Charger", "Muscle", "Épico", 87, 78, 90, 450, "#747990", "Carrocería de grafito y chasis reforzado para los roces más duros."),
  car(4, "JDM Drifter", "JDM", "Común", 69, 84, 66, 180, "#36c8da", "Ligero y nervioso, sale rápido de cada curva."),
  car(5, "Skyline Street", "JDM", "Raro", 80, 85, 73, 320, "#626dff", "Un cupé urbano afinado para encadenar curvas."),
  car(6, "Supra Turbo", "JDM", "Épico", 89, 88, 68, 480, "#eb69b7", "Su turbo alcanza el ritmo de carrera en pocos metros."),
  car(7, "Italian Veloce", "Supercars", "Raro", 90, 88, 61, 370, "#ffc342", "Una silueta baja que corta el aire sobre la pista."),
  car(8, "Vortex GT", "Supercars", "Épico", 94, 92, 63, 540, "#a363e9", "Alerón alto y aceleración instantánea para el circuito."),
  car(9, "Venom", "Supercars", "Legendario", 99, 96, 58, 780, "#a8ea43", "El más veloz de la serie exige precisión en cada curva."),
  car(10, "Monster 4x4", "Off-road", "Común", 61, 65, 96, 190, "#78af54", "Ejes altos y neumáticos grandes absorben impactos."),
  car(11, "Desert Runner", "Off-road", "Raro", 73, 78, 91, 300, "#d9a260", "Una camioneta ligera con suspensión para terreno irregular."),
  car(12, "Mud Crusher", "Off-road", "Legendario", 78, 81, 99, 700, "#f58d44", "El chasis más resistente de la colección conserva impulso tras un golpe."),
];

export const categoryColors: Record<Category, string> = { Muscle: "#ff783d", JDM: "#38dceb", Supercars: "#b581ff", "Off-road": "#a7db57" };
export const rarityColors: Record<Rarity, string> = { "Común": "#a8acb6", Raro: "#57b9f9", "Épico": "#bf8cff", Legendario: "#ffba57" };
export const paint = [
  ["Naranja", "#f57b32"], ["Rojo", "#ef4b49"], ["Cian", "#36c8da"],
  ["Azul", "#626dff"], ["Violeta", "#a363e9"], ["Verde", "#a8ea43"],
  ["Amarillo", "#ffc342"], ["Plata", "#b6bdcc"],
] as const;

export const serial = (id: number) => String(id).padStart(2, "0");
