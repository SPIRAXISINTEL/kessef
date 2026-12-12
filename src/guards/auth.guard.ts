export function canActivate(isAuthenticated: boolean, requiredPermission?: string) {
  if (!isAuthenticated) return false;
  return requiredPermission ? requiredPermission.length > 0 : true;
}