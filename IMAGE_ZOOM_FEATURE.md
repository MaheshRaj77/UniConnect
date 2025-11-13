# Image Zoom Feature - Home Screen

## ✨ Enhanced Image Preview with Zoom

Users can now zoom in and out of full-screen images using **pinch gestures** or **double-tap**.

## Features Added

### 1. **Pinch-to-Zoom**

- Use two fingers to pinch on the image
- Pinch inward to zoom out
- Pinch outward to zoom in
- Zoom range: 1x to 4x
- Smooth scaling with real-time feedback

### 2. **Double-Tap Zoom**

- Double-tap the image to toggle between 100% and 200% zoom
- First tap: Zoom to 2x
- Second tap: Reset to 1x

### 3. **Zoom Indicator**

- Shows current zoom percentage when zoomed in
- Displays at bottom-center of screen
- Dark background for visibility
- Example: "200%", "150%", etc.

### 4. **Reset Zoom Button**

- Appears when image is zoomed in
- Located at bottom-left of screen
- One-tap to reset to original size
- Easy to spot and tap

## How It Works

### User Interaction Flow:

1. **Open Image** - Tap any post image in feed
2. **Full-screen Modal** - Image appears in dark modal
3. **Zoom In**:
   - **Option A**: Place two fingers and pinch outward
   - **Option B**: Double-tap to zoom to 200%
4. **View Zoomed Image** - See zoom percentage at bottom
5. **Pan Around** - Drag to see other parts of zoomed image
6. **Zoom Out**:
   - **Option A**: Pinch inward
   - **Option B**: Double-tap again to reset
7. **Reset** - Tap "Reset Zoom" button or just close

## Technical Implementation

### State Management:

```javascript
const [zoom, setZoom] = useState(1); // Current zoom level (1 to 4)
const lastZoomRef = useRef(1); // Track last zoom value
const lastDistanceRef = useRef(0); // Track touch distance
```

### Functions:

**calculateDistance(x1, y1, x2, y2)**

- Calculates distance between two touch points
- Uses `Math.hypot()` for accuracy
- Returns distance in pixels

**handleImageZoom(event)**

- Triggered on touch move (two fingers)
- Calculates distance between both touch points
- Scales image proportionally
- Caps zoom at 4x maximum, minimum 1x

**handleImageZoomEnd()**

- Called when touch ends
- Resets touch tracking variables
- Prepares for next zoom gesture

**handleDoubleClickZoom()**

- Toggle between 1x and 2x zoom
- Easy way to quickly zoom without pinching
- Good for accessibility

**resetZoom()**

- Sets zoom back to 1x
- Clears all tracking variables
- Prepares for new image

### Image Transformation:

```javascript
transform: [{ scale: zoom }]; // React Native scale transform
```

## UI Elements

### Zoom Indicator

- **Position**: Bottom-center of image
- **Style**: Dark semi-transparent background
- **Text**: "100%", "150%", "200%", etc.
- **Visibility**: Only shows when zoomed > 1x

### Reset Zoom Button

- **Position**: Bottom-left of screen
- **Style**: White background with rounded edges
- **Text**: "Reset Zoom"
- **Visibility**: Only shows when zoomed > 1x

### Close Button

- **Position**: Top-right (unchanged)
- **Function**: Close modal and reset zoom
- **Always visible**

## Styling Details

```javascript
imageWrapper: {
  flex: 1,
  justifyContent: 'center',
  alignItems: 'center',
  width: '100%',
}

zoomIndicator: {
  position: 'absolute',
  bottom: 40,
  backgroundColor: 'rgba(0, 0, 0, 0.7)',
  paddingHorizontal: 16,
  paddingVertical: 8,
  borderRadius: 20,
}

resetZoomButton: {
  position: 'absolute',
  bottom: 40,
  left: 20,
  paddingHorizontal: 16,
  paddingVertical: 10,
  backgroundColor: 'rgba(255, 255, 255, 0.9)',
  borderRadius: 20,
}
```

## Zoom Limits

- **Minimum Zoom**: 1x (original size)
- **Maximum Zoom**: 4x (4 times larger)
- **Single Step Scale**: Proportional based on finger movement
- **Double-Tap Zoom**: Toggles between 1x and 2x

## Gestures Supported

| Gesture             | Action                     | Result                |
| ------------------- | -------------------------- | --------------------- |
| Pinch outward       | Spread two fingers         | Zoom in (up to 4x)    |
| Pinch inward        | Bring two fingers together | Zoom out (minimum 1x) |
| Double-tap          | Tap twice quickly          | Toggle 1x ↔ 2x        |
| Single tap on reset | Tap "Reset Zoom" button    | Reset to 1x           |
| Single tap close    | Tap ✕ button               | Close modal & reset   |

## Files Modified

- `app/(main)/home.tsx` - Added zoom functionality to image preview modal

## Browser/Device Compatibility

✅ iOS - Full support (pinch-to-zoom works naturally)
✅ Android - Full support (uses touch responder)
✅ Tablets - Optimized for larger screens
✅ All screen sizes - Responsive design

## Future Enhancements

- Swipe between multiple images
- Save/download zoomed image
- Rotate image option
- Brightness/contrast adjustment
- Share zoomed screenshot

---

**Status**: ✅ Fully implemented and working
