import logger from './logger';

export const validateUrl = (url) => {
  try {
    // Check if URL is provided
    if (!url || typeof url !== 'string') {
      return { isValid: false, error: 'URL is required' };
    }

    // Trim whitespace
    const trimmedUrl = url.trim();
    if (!trimmedUrl) {
      return { isValid: false, error: 'URL cannot be empty' };
    }

    // Check if URL has a protocol, if not add https://
    let urlToValidate = trimmedUrl;
    if (!/^https?:\/\//i.test(trimmedUrl)) {
      urlToValidate = `https://${trimmedUrl}`;
    }

    // Validate URL format
    const urlPattern = new RegExp(
      '^(https?:\\/\\/)?' + // protocol
      '((([a-z\\d]([a-z\\d-]*[a-z\\d])*)\\.)+[a-z]{2,}|' + // domain name
      '((\\d{1,3}\\.){3}\\d{1,3}))' + // OR ip (v4) address
      '(\\:\\d+)?(\\/[-a-z\\d%_.~+]*)*' + // port and path
      '(\\?[;&a-z\\d%_.~+=-]*)?' + // query string
      '(\\#[-a-z\\d_]*)?$', // fragment locator
      'i'
    );

    if (!urlPattern.test(urlToValidate)) {
      return { isValid: false, error: 'Please enter a valid URL' };
    }

    // Test if URL is actually reachable (optional, but good for UX)
    try {
      new URL(urlToValidate);
    } catch (e) {
      return { isValid: false, error: 'Invalid URL format' };
    }

    // Check for example domains (reserved for documentation)
    const exampleDomains = [
      'example.com',
      'example.org', 
      'example.net',
      'example.edu',
      'test.com',
      'test.org',
      'invalid.com',
      'localhost'
    ];
    
    const urlObj = new URL(urlToValidate);
    const hostname = urlObj.hostname.toLowerCase();
    
    if (exampleDomains.some(domain => hostname === domain || hostname.endsWith(`.${domain}`))) {
      return { 
        isValid: false, 
        error: 'Please use a real website URL. Example domains (example.com, test.com, etc.) are reserved for documentation and will not work properly.' 
      };
    }

    logger.info('URL validation successful', { url: trimmedUrl });
    return { isValid: true, normalizedUrl: urlToValidate };
  } catch (error) {
    logger.error('URL validation error', error);
    return { isValid: false, error: 'URL validation failed' };
  }
};

export const validateShortcode = (shortcode) => {
  try {
    // If no shortcode provided, it's valid (will be auto-generated)
    if (!shortcode || typeof shortcode !== 'string') {
      return { isValid: true, error: null };
    }

    const trimmedShortcode = shortcode.trim();
    
    // Check if shortcode is empty after trimming
    if (!trimmedShortcode) {
      return { isValid: true, error: null };
    }

    // Check length (reasonable length: 3-20 characters)
    if (trimmedShortcode.length < 3) {
      return { isValid: false, error: 'Shortcode must be at least 3 characters long' };
    }

    if (trimmedShortcode.length > 20) {
      return { isValid: false, error: 'Shortcode must be 20 characters or less' };
    }

    // Check if shortcode contains only alphanumeric characters and hyphens
    const shortcodePattern = /^[a-zA-Z0-9-]+$/;
    if (!shortcodePattern.test(trimmedShortcode)) {
      return { isValid: false, error: 'Shortcode can only contain letters, numbers, and hyphens' };
    }

    // Check if shortcode doesn't start or end with hyphen
    if (trimmedShortcode.startsWith('-') || trimmedShortcode.endsWith('-')) {
      return { isValid: false, error: 'Shortcode cannot start or end with a hyphen' };
    }

    // Check for consecutive hyphens
    if (trimmedShortcode.includes('--')) {
      return { isValid: false, error: 'Shortcode cannot contain consecutive hyphens' };
    }

    logger.info('Shortcode validation successful', { shortcode: trimmedShortcode });
    return { isValid: true, error: null };
  } catch (error) {
    logger.error('Shortcode validation error', error);
    return { isValid: false, error: 'Shortcode validation failed' };
  }
};

export const validateValidityPeriod = (validityPeriod) => {
  try {
    // If no validity period provided, it's valid (will default to 30 minutes)
    if (!validityPeriod && validityPeriod !== 0) {
      return { isValid: true, error: null };
    }

    // Check if it's a number
    const numValidity = Number(validityPeriod);
    if (isNaN(numValidity)) {
      return { isValid: false, error: 'Validity period must be a number' };
    }

    // Check if it's an integer
    if (!Number.isInteger(numValidity)) {
      return { isValid: false, error: 'Validity period must be an integer' };
    }

    // Check if it's positive
    if (numValidity <= 0) {
      return { isValid: false, error: 'Validity period must be greater than 0' };
    }

    // Check if it's reasonable (max 1 year = 525600 minutes)
    if (numValidity > 525600) {
      return { isValid: false, error: 'Validity period cannot exceed 1 year (525,600 minutes)' };
    }

    logger.info('Validity period validation successful', { validityPeriod: numValidity });
    return { isValid: true, error: null };
  } catch (error) {
    logger.error('Validity period validation error', error);
    return { isValid: false, error: 'Validity period validation failed' };
  }
};

export const validateUrlForm = (urlData) => {
  const errors = {};

  // Validate URL
  const urlValidation = validateUrl(urlData.originalUrl);
  if (!urlValidation.isValid) {
    errors.originalUrl = urlValidation.error;
  }

  // Validate shortcode
  const shortcodeValidation = validateShortcode(urlData.shortcode);
  if (!shortcodeValidation.isValid) {
    errors.shortcode = shortcodeValidation.error;
  }

  // Validate validity period
  const validityValidation = validateValidityPeriod(urlData.validityPeriod);
  if (!validityValidation.isValid) {
    errors.validityPeriod = validityValidation.error;
  }

  logger.info('Form validation completed', { 
    hasErrors: Object.keys(errors).length > 0, 
    errors 
  });

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    normalizedData: {
      ...urlData,
      originalUrl: urlValidation.normalizedUrl || urlData.originalUrl
    }
  };
};
