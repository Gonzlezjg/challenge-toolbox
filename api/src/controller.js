const axios = require("axios");

const EXTERNAL_API_URL = "https://echo-serv.tbxnet.com/v1/secret";
const API_KEY = "Bearer aSuperSecretKey";

const axiosInstance = axios.create({
  baseURL: EXTERNAL_API_URL,
  headers: { Authorization: API_KEY, Accept: "application/json" },
});

const getList = async (req, res) => {
  try {
    const response = await axiosInstance.get("/files");
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener lista de archivos" });
  }
};

const getFormattedData = async (req, res) => {
  try {
    const { fileName } = req.query;

    let files = [];
    if (fileName) {
      files = [fileName];
    } else {
      const listResponse = await axiosInstance.get("/files");
      files = listResponse.data.files;
    }

    const promises = files.map(async (file) => {
      try {
        const fileResponse = await axiosInstance.get(`/file/${file}`);
        const lines = fileResponse.data.split("\n");
        const validLines = [];

        lines.forEach((line, index) => {
          if (index === 0) return;
          const columns = line.split(",");

          if (columns.length === 4) {
            const [file, text, number, hex] = columns;
            if (file && text && number && hex) {
              validLines.push({
                text: text.trim(),
                number: Number(number),
                hex: hex.trim(),
              });
            }
          }
        });

        if (validLines.length > 0) {
          return {
            file,
            lines: validLines,
          };
        }
        return null;
      } catch (err) {
        return null;
      }
    });

    const results = await Promise.all(promises);

    const finalData = results.filter((r) => r !== null);

    res.status(200).json(finalData);
  } catch (error) {
    res.status(500).json({ error: "Error interno del servidor" });
  }
};

module.exports = {
  getList,
  getFormattedData,
};
