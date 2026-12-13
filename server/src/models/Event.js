import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    eventCode: {
      type: String,
      required: [true, 'Event code is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    dateTime: {
      type: Date,
      required: [true, 'Date and time is required'],
    },
    venue: {
      type: String,
      required: [true, 'Venue is required'],
      trim: true,
    },
    ticketPrice: {
      type: Number,
      required: [true, 'Ticket price is required'],
      min: [0, 'Ticket price cannot be negative'],
    },
    totalSeats: {
      type: Number,
      required: [true, 'Total seats is required'],
      min: [0, 'Total seats cannot be negative'],
    },
    availableSeats: {
        type: Number,
        min: [0, 'Available seats cannot be negative'],
        default: function () {
          return this.totalSeats;
        },
    },
  },
  { timestamps: true }
);

// If availableSeats is not provided on creation, default it to totalSeats.
// Done in pre-validate so it runs before validation.
eventSchema.pre('validate', function (next) {
  if (this.availableSeats === undefined || this.availableSeats === null) {
    this.availableSeats = this.totalSeats;
  }
  next();
});

const Event = mongoose.model('Event', eventSchema);

export default Event;