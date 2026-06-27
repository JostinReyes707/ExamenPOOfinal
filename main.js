import inquirer from "inquirer";
import chalk from "chalk";

import categoriaController from "./app/controllers/categoriaController.js";
import productoController from "./app/controllers/productoController.js";
import MovimientoController from "./app/controllers/movimientoController.js";

async function init() {
  const setup = await inquirer.prompt([
    {
      type: "select",
      name: "opcion",
      message: "¿Qué deseas hacer?",
      choices: [
        {
          name: "Categorías",
          value: "1",
        },
        {
          name: "Productos",
          value: "2",
        },
        {
          name: "Movimientos",
          value: "3",
        },
        {
          name: "Salir",
          value: "4",
        },
      ],
    },
  ]);

  console.log(chalk.bgGray.black("Opción seleccionada: " + setup.opcion));
  return setup.opcion;
}

async function MainMenu(opcion) {
  if (opcion === "1") {
    const categoria = new categoriaController(opcion);
    await categoria.init();
  } else if (opcion === "2") {
    const producto = new productoController(opcion);
    await producto.init();
  } else if (opcion === "3") {
    const movimiento = new MovimientoController();
    await movimiento.verMovimientos();
  } else if (opcion === "4") {
    console.log(chalk.bgGreen.white("¡Hasta pronto!"));
  } else {
    console.log(
      chalk.bgRed.white(
        "Opción no válida. Por favor, selecciona una opción válida.",
      ),
    );
  }
}

let opcion;
do {
  console.clear();
  opcion = await init();
  await MainMenu(opcion);
} while (opcion !== "4");
