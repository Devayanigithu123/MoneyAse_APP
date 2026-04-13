# MoneyAse - Premium Fintech Mobile App UI

A beautiful, premium fintech mobile application built with React Native and Expo, featuring a modern design with dark blue theme and white background.

## 📱 Features

### 1. **Animated Logo Intro Screen**
- Smooth fade-in and scale animation
- MoneyAse branding
- Auto-navigates to permissions screen after 3 seconds

### 2. **Permissions Screen**
- Clean, modern UI requesting necessary permissions
- Phone, SMS, Location, and Notifications
- Professional icon design with explanations

### 3. **Phone Number Entry**
- Clean input with country code (+91)
- Real-time validation
- 10-digit mobile number input
- Disabled submit until valid number entered

### 4. **OTP Verification**
- 6-digit OTP input with auto-focus
- Auto-submit when all digits entered
- Resend OTP with 30-second countdown timer
- Clean, minimalist design

### 5. **Premium Dashboard**
Features include:

#### Header
- Profile avatar (initials-based)
- MoneyAse logo center
- Notification bell with badge

#### Credit Score Section
- Large, prominent score display (750/900)
- Credit rating (Excellent)
- Eligibility status
- Refresh button

#### Auto-Sliding Banners
- Smooth horizontal carousel
- Multiple loan offers (Personal, Credit Card, Home, Business)
- Auto-slides every 3 seconds
- Pagination dots indicator
- "Apply Now" CTA buttons

#### Products Section
- 6 product cards in grid layout:
  - Personal Loan
  - Credit Card
  - Home Loan
  - Insurance
  - Investment
  - Gold Loan
- Color-coded icons
- Quick description for each

#### Current Loans Section
- Loan cards showing:
  - Loan type and number
  - Status badges (Active/Completed/Pending)
  - Loan amount and monthly EMI
  - Next due date
  - Progress bar (% paid)
  - Download statement button

## 🎨 Design System

### Color Palette
- **Primary**: Dark Blue (#1E3A8A)
- **Accent**: Light Blue (#60A5FA)
- **Background**: White (#FFFFFF)
- **Success**: Green (#10B981)
- **Text**: Dark (#1E293B) and Gray (#64748B)

### Typography
- Bold headings (700 weight)
- Clear hierarchy
- Readable font sizes (14px-28px)

### Components
- Rounded corners (12px-20px border radius)
- Subtle shadows for depth
- Smooth transitions
- Touch-friendly buttons (minimum 44px height)

## 📂 Project Structure

```
app/
├── index.tsx              # Animated splash screen
├── permissions.tsx        # Permissions request screen
├── phone.tsx             # Phone number entry
├── otp.tsx               # OTP verification
├── dashboard.tsx         # Main dashboard
└── constants/
    ├── colors.ts         # Color system
    └── mockData.ts       # Mock data for UI
```

## 🚀 Technology Stack

- **React Native** - Cross-platform mobile framework
- **Expo Router** - File-based routing
- **TypeScript** - Type safety
- **React Native Reanimated** - Smooth animations
- **Expo Vector Icons** - Icon library

## 📱 Screens Flow

1. Splash Screen (Logo Animation) → 
2. Permissions Screen → 
3. Phone Number Entry → 
4. OTP Verification → 
5. Dashboard (Main App)

## ✨ Key UI/UX Features

- **Smooth Animations**: Logo intro, page transitions
- **Auto-focus Inputs**: Seamless OTP entry experience
- **Loading States**: Disabled buttons until valid input
- **Visual Feedback**: Color changes, shadows, hover states
- **Responsive Design**: Works on all mobile screen sizes
- **Professional Typography**: Clear hierarchy and readability
- **Touch-Optimized**: Large touch targets for better UX
- **Status Indicators**: Color-coded loan statuses
- **Progress Visualization**: Progress bars for active loans

## 🎯 Mock Data Included

All screens use mock data for demonstration:
- User profile (Rajesh Kumar)
- Credit score (750/900 - Excellent)
- 4 promotional banners
- 6 financial products
- 3 loan examples (Active/Completed)

## 📝 Notes

- This is a **UI-only** implementation (no backend integration)
- All data is mocked for demonstration purposes
- OTP verification accepts any 6-digit code
- Perfect for showcasing fintech app design
- Ready for backend integration

## 🎨 Design Highlights

- **Premium Feel**: Clean, professional interface
- **Brand Consistency**: MoneyAse logo throughout
- **Color Psychology**: Blue conveys trust and security
- **Visual Hierarchy**: Important information stands out
- **White Space**: Generous spacing for clarity
- **Micro-interactions**: Smooth transitions and animations

---

Built with ❤️ using React Native & Expo
