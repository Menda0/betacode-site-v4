import mongoose, { type InferSchemaType } from "mongoose"
import { connectDB } from "@/lib/mongoose"

const answerSummarySchema = new mongoose.Schema(
  {
    questionId: { type: String, required: true },
    label: { type: String, required: true },
    value: { type: String, required: true },
  },
  { _id: false }
)

const contactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, lowercase: true },
  website: { type: String },
  phone: { type: String },
  company: { type: String },
  message: { type: String },
  topic: { type: String },
  stage: { type: String },
  when: { type: String },
  selectedService: { type: String },
  source: {
    type: String,
    enum: ["general", "betacode-ventures", "price-calculator"],
    default: "price-calculator",
    required: true,
  },
  answers: { type: Map, of: String, default: {} },
  outcomes: { type: [String], default: [] },
  answerSummary: { type: [answerSummarySchema], default: [] },
  priceSummary: { type: String, default: "" },
  locale: { type: String, enum: ["en", "pt"], required: true },
  suspicious: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
})

export type ContactDocument = InferSchemaType<typeof contactSchema> & {
  _id: mongoose.Types.ObjectId
}

export async function getContactModel() {
  await connectDB()
  return (
    mongoose.models.Contact ??
    mongoose.model("Contact", contactSchema, "contacts")
  )
}
