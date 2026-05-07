import { Camera, Save, Trash2 } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import api from "../api/client";
import PageHeader from "../components/PageHeader";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user, persistUser } = useAuth();
  const [avatar, setAvatar] = useState(user.avatar || "");

  const previewAvatar = avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`;

  const chooseAvatar = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      toast.error("Profile image must be smaller than 3 MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setAvatar(reader.result);
    reader.onerror = () => toast.error("Could not read image");
    reader.readAsDataURL(file);
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const { data } = await api.patch("/users/profile", {
        name: form.get("name"),
        title: form.get("title"),
        avatar
      });
      persistUser(data.user);
      toast.success("Profile saved to MongoDB");
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Could not save profile");
    }
  };

  return (
    <>
      <PageHeader eyebrow="Settings" title="Profile management" subtitle="Keep identity, title, and workspace presence polished." />
      <section className="panel profile-panel">
        <div className="avatar-editor">
          <img className="profile-avatar" src={previewAvatar} alt={user.name} />
          <label className="avatar-upload">
            <Camera size={18} />
            <span>Upload photo</span>
            <input type="file" accept="image/*" onChange={chooseAvatar} />
          </label>
          {avatar && (
            <button type="button" className="secondary-button" onClick={() => setAvatar("")}>
              <Trash2 size={17} /> Remove
            </button>
          )}
        </div>
        <form className="stack-form" onSubmit={saveProfile}>
          <label>Name<input name="name" defaultValue={user.name} required /></label>
          <label>Email<input defaultValue={user.email} disabled /></label>
          <label>Title<input name="title" defaultValue={user.title} /></label>
          <label>Role<input defaultValue={user.role} disabled /></label>
          <button className="primary-button"><Save size={18} /> Save profile</button>
        </form>
      </section>
    </>
  );
}
