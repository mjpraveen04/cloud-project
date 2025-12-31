# 🔧 Download Issues - Troubleshooting Guide

## ✅ **Issues Fixed:**

### 1. **"Unauthorized" Error on Bulk Download**
**Problem**: Form submission couldn't send Authorization headers properly
**Solution**: ✅ Fixed - Now uses `fetch()` API with proper Bearer token authentication

### 2. **"Failed to get folder download info"**
**Problem**: Backend auth middleware didn't support query parameter tokens
**Solution**: ✅ Fixed - Updated auth middleware to support both header and query tokens

### 3. **"No data" in Download Preview**
**Problem**: Frontend wasn't properly handling API response format
**Solution**: ✅ Fixed - Improved error handling and data parsing

## 🧪 **Testing the Fixes:**

### Test Bulk Download:
1. **Select 2-3 files** in Dashboard
2. **Click "Download" button** (should be green)
3. **Check preview info** - should show file count and sizes
4. **Click "Start Download"** - should download ZIP file

### Test Folder Download:
1. **Find folder with files** in Dashboard
2. **Click download icon** (📥) on folder card
3. **Check folder info** - should show files/subfolders count
4. **Click "Start Download"** - should download folder ZIP

## 🚨 **Still Having Issues?**

### Check Browser Console:
Open DevTools (F12) → Console tab, look for errors like:

```
✅ Good: "Download started: filename.zip"
❌ Bad: "Failed to get download info"
❌ Bad: "Authentication required"
❌ Bad: "Network error" or CORS errors
```

### Check Network Tab:
DevTools → Network tab → Try download → Look for:

```
✅ Good: POST /api/files/bulk/download → 200 OK
✅ Good: GET /api/folders/123/download/info → 200 OK
❌ Bad: Any 401 Unauthorized responses
❌ Bad: Any CORS preflight failures
```

### Environment Variables:
Make sure your `.env.local` has:

```env
NEXT_PUBLIC_API_URL=https://backend.bytematic.in
```

### Authentication Check:
Test if you're properly logged in:

```javascript
// In browser console:
console.log('Token:', localStorage.getItem('token'))
// Should show a JWT token, not null
```

## 🔧 **Common Solutions:**

### If Downloads Still Don't Work:

1. **Clear Browser Cache**:
   - Hard refresh (Ctrl+Shift+R)
   - Clear localStorage: `localStorage.clear()`
   - Re-login to get fresh token

2. **Check Token Expiry**:
   - JWT tokens expire after 7 days
   - If downloads fail, try logging out and back in

3. **Network Issues**:
   - Try different browser
   - Disable ad blockers/extensions
   - Check if behind corporate firewall

4. **Server Issues**:
   - Check if backend is running on Render
   - Verify API endpoints are accessible

## 📊 **Debug Information:**

Add this to browser console to debug:

```javascript
// Test API connection
fetch('https://backend.bytematic.in/api/health')
  .then(r => r.json())
  .then(d => console.log('API Health:', d))
  .catch(e => console.error('API Error:', e))

// Test authentication
const token = localStorage.getItem('token')
fetch('https://backend.bytematic.in/api/files', {
  headers: { 'Authorization': `Bearer ${token}` }
})
.then(r => r.json())
.then(d => console.log('Auth Test:', d))
.catch(e => console.error('Auth Error:', e))
```

## 🎯 **Expected Behavior:**

### Bulk Download Flow:
```
Select Files → Download Button Appears → Click → Preview Modal → Start Download → ZIP File Downloads
```

### Folder Download Flow:
```
Click Folder Download Icon → Folder Info Modal → Start Download → ZIP File Downloads
```

Both should result in actual ZIP files being downloaded to your Downloads folder!

---

**Need more help?** Check the browser console and network tab for specific error messages.