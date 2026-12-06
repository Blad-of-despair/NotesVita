import { register } from "node:module";

const hadMongoUri = Boolean(process.env.MONGO_URI);
if (!process.env.MONGO_URI) process.env.MONGO_URI = "mongodb://localhost:27017/notes_app_test";
if (!process.env.JWT_SECRET) process.env.JWT_SECRET = "test-secret-that-is-long-enough";
process.env.TEST_MONGO_AVAILABLE = hadMongoUri ? "1" : "0";

register(new URL("./alias-hook.mjs", import.meta.url));
