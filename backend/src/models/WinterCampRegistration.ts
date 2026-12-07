import mongoose, { Document, Schema } from "mongoose";

export enum WinterCampStatus {
  PENDING = "pending",
  CONTACTED = "contacted",
  ENROLLED = "enrolled",
  CANCELLED = "cancelled",
}

export interface ISelectedSchedule {
  eventId?: string;
  eventTitle: string;
  scheduleId?: string;
  scheduleLabel: string;
  scheduleDate?: Date;
}

export interface IWinterCampRegistration extends Document {
  studentName: string;
  studentEmail?: string;
  parentEmail?: string;
  parentPhone?: string;
  grade: string;
  city?: string;
  selectedPrograms: string[];
  selectedSchedules?: ISelectedSchedule[];
  offerType?: string;
  couponCode?: string;
  coupon30Code?: string;
  coupon50Code?: string;
  siblingName?: string;
  siblingGrade?: string;
  interests?: string[];
  message?: string;
  status: WinterCampStatus;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const WinterCampRegistrationSchema = new Schema<IWinterCampRegistration>(
  {
    studentName: {
      type: String,
      required: [true, "Student name is required"],
      trim: true,
    },
    studentEmail: {
      type: String,
      trim: true,
      lowercase: true,
    },
    parentEmail: {
      type: String,
      trim: true,
      lowercase: true,
    },
    parentPhone: {
      type: String,
      trim: true,
    },
    grade: {
      type: String,
      required: [true, "Grade is required"],
      trim: true,
    },
    city: {
      type: String,
      trim: true,
    },
    selectedPrograms: {
      type: [String],
      default: [],
    },
    selectedSchedules: {
      type: [
        {
          eventId: { type: String, trim: true },
          eventTitle: { type: String, required: true, trim: true },
          scheduleId: { type: String, trim: true },
          scheduleLabel: { type: String, required: true, trim: true },
          scheduleDate: { type: Date },
        },
      ],
      default: [],
    },
    interests: {
      type: [String],
      default: [],
    },
    offerType: {
      type: String,
      trim: true,
    },
    couponCode: {
      type: String,
      trim: true,
    },
    coupon30Code: {
      type: String,
      trim: true,
    },
    coupon50Code: {
      type: String,
      trim: true,
    },
    siblingName: {
      type: String,
      trim: true,
    },
    siblingGrade: {
      type: String,
      trim: true,
    },
    message: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: Object.values(WinterCampStatus),
      default: WinterCampStatus.PENDING,
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

WinterCampRegistrationSchema.index({ studentEmail: 1 });
WinterCampRegistrationSchema.index({ parentEmail: 1 });
WinterCampRegistrationSchema.index({ status: 1 });
WinterCampRegistrationSchema.index({ createdAt: -1 });

export default mongoose.model<IWinterCampRegistration>(
  "WinterCampRegistration",
  WinterCampRegistrationSchema
);

