const app = require('./app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`mi-app escuchando en http://0.0.0.0:${PORT}`);
});
