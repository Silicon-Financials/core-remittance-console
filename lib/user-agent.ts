/** The browser's version, from the token after its name, e.g. "Chrome/131.0.6778" to "131". */
const majorVersion = (userAgent: string, token: string) => {
  const match = new RegExp(String.raw`${token}/(\d+)`).exec(userAgent);
  if (!match) return "";
  return ` ${match[1]}`;
};

/**
 * The device and browser from a stored user-agent string. Order matters: Edge and Opera also say
 * Chrome, and Chrome also says Safari, so the more specific names are checked first.
 */
export const describeUserAgent = (userAgent: string) => {
  let device = "Unknown device";
  if (/iPhone/.test(userAgent)) device = "iPhone";
  else if (/iPad/.test(userAgent)) device = "iPad";
  else if (/Android/.test(userAgent)) device = "Android phone";
  else if (/Windows/.test(userAgent)) device = "Windows computer";
  else if (/Macintosh|Mac OS X/.test(userAgent)) device = "Mac";
  else if (/Linux/.test(userAgent)) device = "Linux computer";

  let browser = "Unknown browser";
  if (/Edg\//.test(userAgent)) browser = `Edge${majorVersion(userAgent, "Edg")}`;
  else if (/OPR\//.test(userAgent)) browser = `Opera${majorVersion(userAgent, "OPR")}`;
  else if (/Firefox\//.test(userAgent)) browser = `Firefox${majorVersion(userAgent, "Firefox")}`;
  else if (/Chrome\//.test(userAgent)) browser = `Chrome${majorVersion(userAgent, "Chrome")}`;
  else if (/Safari\//.test(userAgent)) browser = `Safari${majorVersion(userAgent, "Version")}`;

  return { device, browser };
};
