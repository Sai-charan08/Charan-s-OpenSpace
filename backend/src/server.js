import app from "./app.js";
import { connectDB } from "./config/db.js";

const port = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(port, () => console.log(`Charan's OpenSpace API running on port ${port}`));
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
