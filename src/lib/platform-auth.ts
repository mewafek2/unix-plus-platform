// Public project configuration only. Never place privileged keys here.
const base = "https://lqazlwhyfkzbiylyviay.supabase.co";
const key = "sb_publishable_1ONHJfOR1J21QOxklN8wRw_Ew4LhPPB";
export type Session = { access_token: string; refresh_token: string; user: { id: string; email?: string } };
export async function request<T>(path: string, token?: string, body?: unknown, method?: string): Promise<T> {
  const response = await fetch(base + path, {
    method: method ?? (body === undefined ? "GET" : "POST"),
    headers: { apikey: key, ...(token ? { Authorization: "Bearer " + token } : {}), "Content-Type": "application/json" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.msg ?? data?.message ?? data?.error_description ?? "Request failed");
  return data as T;
}
export const signIn = (email: string,password: string) => request<Session>("/auth/v1/token?grant_type=password",undefined,{email,password});
export const signUp = (email: string,password: string) => request<unknown>("/auth/v1/signup",undefined,{email,password});
export const signOut = (token: string) => request<unknown>("/auth/v1/logout",token,{});
export const recover = (email: string) => request<unknown>("/auth/v1/recover",undefined,{email});
export type Role = {role:string;branch_id:string|null};
export type Grant = {kind:string;starts_at:string;ends_at:string|null;revoked_at:string|null};
export const roles = (token:string) => request<Role[]>("/rest/v1/staff_roles?select=role,branch_id&user_id=eq."+encodeURIComponent(JSON.parse(atob((token.split(".")[1]??"").replace(/-/g,"+").replace(/_/g,"/"))).sub),token);
export const grants = (token:string) => request<Grant[]>("/rest/v1/access_grants?select=kind,starts_at,ends_at,revoked_at",token);
export function canManage(items: Role[]) { return items.some(r => r.branch_id === null && ["owner","admin"].includes(r.role)); }
export function activeGrants(items: Grant[], now = Date.now()) { return items.filter(g=>!g.revoked_at && Date.parse(g.starts_at)<=now && (!g.ends_at || Date.parse(g.ends_at)>now)); }

export const refreshSession = (refresh_token:string) => request<Session>("/auth/v1/token?grant_type=refresh_token",undefined,{refresh_token});
export const changePassword = (token:string,password:string) => request<unknown>("/auth/v1/user",token,{password},"PUT");
export type Profile = {id:string;display_name:string;language:string};
export async function ensureProfile(session:Session):Promise<Profile> {
 const rows=await request<Profile[]>("/rest/v1/profiles?select=id,display_name,language&id=eq."+encodeURIComponent(session.user.id),session.access_token);
 if(rows[0]) return rows[0];
 await request<unknown>("/rest/v1/profiles",session.access_token,{id:session.user.id});
 return {id:session.user.id,display_name:"",language:"ar"};
}

export async function uploadLearningFile(file:File,token:string){
 const ext=file.name.toLowerCase().split(".").pop();
 const mime=ext==="mp4"?"video/mp4":ext==="webm"?"video/webm":ext==="pdf"?"application/pdf":"text/html";
 if(!["pdf","html","htm","mp4","webm"].includes(ext??"")||file.size>(mime.startsWith("video/")?52428800:20971520))throw Error("PDF/HTML max 20 MB; video max 50 MB");
 const path=crypto.randomUUID()+"."+(ext==="htm"?"html":ext);
 const res=await fetch(base+"/storage/v1/object/learning-private/"+path,{method:"POST",headers:{apikey:key,Authorization:"Bearer "+token,"Content-Type":mime,"x-upsert":"false"},body:file});
 if(!res.ok)throw Error("Upload failed");
 return path;
}
export async function signedLearningFile(path:string,token:string){
 const result=await request<{signedURL:string}>("/storage/v1/object/sign/learning-private/"+encodeURIComponent(path),token,{expiresIn:3600});
 return base+"/storage/v1"+result.signedURL;
}
