import React from "react";
import { useState } from "react";
import { api } from "../services/api";

export default function PostForm({ post, onSave }) {
  const [values, setValues] = useState({
    title: post?.title || "",
    content: post?.content || "",
    tags: post?.tags?.join(", ") || "",
    image: post?.image || ""
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      let image = values.image;
      const file = event.currentTarget.elements.imageFile.files[0];
      if (file) {
        const formData = new FormData();
        formData.append("image", file);
        ({ url: image } = await api("/uploads", { method: "POST", body: formData }));
      }
      const payload = { ...values, image, tags: values.tags.split(",").map(tag => tag.trim()).filter(Boolean) };
      const result = post
        ? await api(`/posts/${post._id}`, { method: "POST", body: payload })
        : await api("/posts", { method: "POST", body: payload });
      onSave(result);
    } catch (reason) { setError(reason.message); }
    finally { setBusy(false); }
  }

  return (
    <form className="form-panel post-form" onSubmit={submit}>
      <label htmlFor="title">Title</label>
      <input id="title" name="title" maxLength="160" required value={values.title} onChange={event => setValues({ ...values, title: event.target.value })} />
      <label htmlFor="content">Story</label>
      <textarea id="content" name="content" rows="12" required value={values.content} onChange={event => setValues({ ...values, content: event.target.value })} />
      <label htmlFor="tags">Tags</label>
      <input id="tags" name="tags" placeholder="Design, Ideas, Travel" value={values.tags} onChange={event => setValues({ ...values, tags: event.target.value })} />
      <label htmlFor="imageFile">Cover image</label>
      <input id="imageFile" name="imageFile" type="file" accept="image/*" />
      <label htmlFor="image">Or image URL</label>
      <input id="image" name="image" type="url" value={values.image} onChange={event => setValues({ ...values, image: event.target.value })} />
      {error && <p className="form-error">{error}</p>}
      <button className="button" type="submit" disabled={busy}>{busy ? "Saving…" : post ? "Save changes" : "Publish story"}</button>
    </form>
  );
}
