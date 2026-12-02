interface GateCookieOptions {
  httpOnly: true;
  secure: true;
  sameSite: "none";
  partitioned: true;
  path: "/";
}

export function gateCookieOptions(): GateCookieOptions {
  return { httpOnly: true, secure: true, sameSite: "none", partitioned: true, path: "/" };
}
