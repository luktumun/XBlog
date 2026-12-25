import React from "react";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { DEFAULT_AVATAR_URL } from "../utils/constants";

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [postCount, setPostCount] = useState(null);
  useEffect(() => {
    api("/users/me")
      .then(profile => setPostCount(profile.postCount))
      .catch(reason => setError(reason.message));
  }, [user.id]);
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const form = new FormData(event.currentTarget);
      let avatar = form.get("avatar");
      const file = event.currentTarget.elements.avatarFile.files[0];
      if (file) {
        const upload = new FormData();
        upload.append("image", file);
        ({ url: avatar } = await api("/uploads", { method: "POST", body: upload }));
      }
      await api("/users/me", { method: "PUT", body: { name: form.get("name"), bio: form.get("bio"), avatar } });
      await refreshUser();
      setMessage("Your profile has been updated.");
    } catch (reason) { setError(reason.message); }
    finally { setBusy(false); }
  }
  return <main className="narrow-page"><span className="eyebrow">A little about you</span><h1>Your profile</h1><p>{user.name}</p>{postCount !== null && <p>Total Posts: {postCount}</p>}<form className="form-panel" onSubmit={submit}><label htmlFor="name">Name</label><input id="name" name="name" required defaultValue={user.name} /><label htmlFor="email">Email</label><p>{user.email}</p><input id="email" name="email" type="email" value={user.email} disabled /><label htmlFor="bio">Bio</label><textarea id="bio" name="bio" rows="4" maxLength="300" defaultValue={user.bio} /><label htmlFor="avatarFile">Upload avatar</label><input id="avatarFile" name="avatarFile" type="file" accept="image/*" /><label htmlFor="avatar">Or avatar URL</label><input id="avatar" name="avatar" type="url" defaultValue={user.avatar || DEFAULT_AVATAR_URL} />{message && <p className="success-text">{message}</p>}{error && <p className="form-error">{error}</p>}<button type="submit" className="button" disabled={busy}>{busy ? "Saving…" : "Save profile"}</button></form></main>;
}
