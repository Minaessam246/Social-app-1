"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectionn = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const connectionn = () => {
    mongoose_1.default.connect("mongodb://localhost:27017/social_app").then(() => console.log("connected")).catch(() => console.log("can't connect"));
};
exports.connectionn = connectionn;
