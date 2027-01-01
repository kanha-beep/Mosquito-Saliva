import mongoose from 'mongoose';

const scoreSchema = new mongoose.Schema({
  kills: { type: Number, required: true, min: 0 },
  device: { type: String, default: 'android' },
}, { timestamps: true });

export default mongoose.model('Score', scoreSchema);
