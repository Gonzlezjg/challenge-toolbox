const express = require("express");
const cors = require("cors");
const app = express();
const port = 3001;
const apiController = require("./src/controller");

app.use(
  cors({
    origin: "*",
  })
);
app.use(express.json());

app.get("/files/data", apiController.getFormattedData);
app.get("/files/list", apiController.getList);

if (require.main === module) {
  app.listen(port, () => {
    console.log(`API escuchando en http://localhost:${port}`);
  });
}

module.exports = app;
