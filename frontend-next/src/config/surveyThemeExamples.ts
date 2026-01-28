/**
 * SurveyJS Custom Theme Examples
 * 
 * You can store these theme configurations in your automation's custom_object_fields.theme
 * and they will be automatically applied to the rendered forms.
 */

// Example 1: Dark theme
export const darkTheme = {
  "themeName": "custom-dark",
  "colorPalette": "dark",
  "isPanelless": false,
  "cssVariables": {
    "--sjs-general-backcolor": "#1a1a1a",
    "--sjs-general-forecolor": "#ffffff",
    "--sjs-primary-backcolor": "#3b82f6",
    "--sjs-primary-forecolor": "#ffffff",
    "--sjs-corner-radius": "8px",
    "--sjs-font-size": "14px"
  }
};

// Example 2: Colorful theme
export const colorfulTheme = {
  "themeName": "custom-colorful",
  "colorPalette": "light",
  "isPanelless": false,
  "cssVariables": {
    "--sjs-general-backcolor": "#f8fafc",
    "--sjs-primary-backcolor": "#8b5cf6",
    "--sjs-primary-forecolor": "#ffffff",
    "--sjs-secondary-backcolor": "#e0e7ff",
    "--sjs-corner-radius": "12px",
    "--sjs-font-size": "16px",
    "--sjs-font-weight-normal": "400",
    "--sjs-font-weight-semibold": "600"
  }
};

// Example 3: Minimal theme
export const minimalTheme = {
  "themeName": "custom-minimal",
  "colorPalette": "light",
  "isPanelless": true,
  "cssVariables": {
    "--sjs-general-backcolor": "#ffffff",
    "--sjs-primary-backcolor": "#000000",
    "--sjs-corner-radius": "0px",
    "--sjs-border-light": "1px solid #e5e5e5",
    "--sjs-font-size": "14px"
  }
};

// Example 4: Corporate theme
export const corporateTheme = {
  "themeName": "custom-corporate",
  "colorPalette": "light",
  "isPanelless": false,
  "cssVariables": {
    "--sjs-general-backcolor": "#f9fafb",
    "--sjs-primary-backcolor": "#1f2937",
    "--sjs-primary-forecolor": "#ffffff",
    "--sjs-secondary-backcolor": "#f3f4f6",
    "--sjs-corner-radius": "4px",
    "--sjs-font-family": "'Inter', sans-serif",
    "--sjs-font-size": "14px",
    "--sjs-shadow-small": "0 1px 2px 0 rgba(0, 0, 0, 0.05)"
  }
};

/**
 * How to use in your automation's custom_object_fields:
 * 
 * {
 *   "parameters": {
 *     "title": "My Form",
 *     "pages": [...]
 *   },
 *   "theme": {
 *     "themeName": "my-custom-theme",
 *     "colorPalette": "light",
 *     "cssVariables": {
 *       "--sjs-primary-backcolor": "#your-color",
 *       "--sjs-corner-radius": "8px"
 *     }
 *   }
 * }
 */
