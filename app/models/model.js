import fs from "fs/promises";
export default class Model {
  table = "models";

  getTable() {
    return this.table;
  }

  async save(payload) {
    const datos = await this.load();
    datos.push(payload);

    return this.update(datos);
  }

  async update(datos, cambios) {
    if (typeof datos === "function") {
      const data = await this.load();
      const index = data.findIndex(datos);

      if (index === -1) {
        return null;
      }

      data[index] = {
        ...data[index],
        ...cambios,
      };

      await fs.writeFile(
        `db/${this.getTable()}.json`,
        JSON.stringify(data, null, 2),
      );
      return data[index];
    }

    await fs.writeFile(
      `db/${this.getTable()}.json`,
      JSON.stringify(datos, null, 2),
    );
    return datos;
  }

  async load() {
    try {
      const data = await fs.readFile(`db/${this.getTable()}.json`, "utf-8");
      return JSON.parse(data);
    } catch (error) {
      return [];
    }
  }
}
