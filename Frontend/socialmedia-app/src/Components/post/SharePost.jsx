import { useContext, useEffect, useRef, useState } from "react";
import { Close, PermMedia } from "@mui/icons-material";
import { ProfileDataContext } from "../../Contexts/ProfileContext";
import { CreatePost } from "../../services/apiService";
import { useNavigate } from "react-router-dom";
import { FALLBACK_PROFILE_IMG } from "../constants";

export default function SharePost({ setPosts, onShare }) {
  const [showAlert, setShowAlert] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [profileImgLoaded, setProfileImgLoaded] = useState(false);
  const [mediaPreview, setMediaPreview] = useState(null);
  const fileInputRef = useRef(null);
  const [formData, setFormData] = useState({
    text: "",
    postImg: "",
  });

  const { profileData } = useContext(ProfileDataContext);
  const navigate = useNavigate();

  // handle createion of post of post data - data
  const sharePost = async (data) => {
    try {
      setSharing(true);
      const post_data = await CreatePost(data); // creating post using CreatePost function
      setPosts((prevPosts) => [...prevPosts, post_data]);
      setShowAlert(true);
    } catch (error) {
      console.error("Error creating post:", error);
    } finally {
      setSharing(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) {
      alert("Please select an image or video file.");
      e.target.value = "";
      return;
    }

    setFormData((prev) => ({ ...prev, postImg: file }));
    setMediaPreview(URL.createObjectURL(file));
  };

  const removeSelectedMedia = () => {
    setFormData((prev) => ({ ...prev, postImg: "" }));
    setMediaPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleTextChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    if (!formData.text || !formData.postImg) {
      alert("Description and Post image are required!");
      return false;
    }
    return true;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const data = new FormData();
    data.append("text", formData.text);
    data.append("postImg", formData.postImg);

    onShare ? onShare(data) : sharePost(data);

    setFormData({
      text: "",
      postImg: "",
    });
    removeSelectedMedia();
  };

  useEffect(() => {
    return () => {
      if (mediaPreview) URL.revokeObjectURL(mediaPreview);
    };
  }, [mediaPreview]);

  useEffect(() => {
    if (showAlert) {
      setTimeout(() => setShowAlert(false), 3000);
    }
  }, [showAlert]);

  return (
    <div className="share-container custom-shodow-b p-4 rounded-xl">
      <div
        className={`message-alert fixed bottom-5 bg-green-500 text-white px-4 py-2 rounded-md transition-all duration-500 ${showAlert ? "opacity-100 translate-y-0" : "opacity-0 translate-y-full"}`}
      >
        Post created successfully!
      </div>

      <form onSubmit={handleSubmit} encType="multipart/form-data">
        <div className="share-top flex space-x-2">
          {!profileImgLoaded && (
            <div className="w-12 h-12 rounded-[50%] bg-gray-200 animate-pulse cursor-pointer" />
          )}
          {profileData.profileImg && (
            <img
              onClick={() => navigate(`/profile/${profileData.username}`)}
              src={profileData.profileImg}
              onLoad={() => setProfileImgLoaded(true)}
              onError={(e) => {
                setProfileImgLoaded(true);
                e.target.src = FALLBACK_PROFILE_IMG;
              }}
              alt="Profile"
              className={`${!profileImgLoaded && "hidden"} w-12 h-12 rounded-[50%] object-cover border cursor-pointer`}
            />
          )}
          <input
            type="text"
            name="text"
            value={formData.text}
            onChange={handleTextChange}
            className="focus:outline-none text-[15px] p-1 w-10/12"
            placeholder={`What is in your mind ${profileData.username} ?`}
          />
        </div>
        {formData.postImg && mediaPreview && (
          <div className="relative mx-auto mt-4 w-[95%] rounded-lg border border-gray-200 bg-gray-50 p-3">
            <div className="mb-2 flex items-center justify-between gap-3">
              <p className="truncate text-sm text-gray-700">
                Selected: {formData.postImg.name}
              </p>
              <button
                type="button"
                onClick={removeSelectedMedia}
                className="flex shrink-0 items-center gap-1 rounded px-2 py-1 text-sm text-red-600 hover:bg-red-50"
                aria-label="Remove selected media"
              >
                <Close fontSize="small" /> Remove
              </button>
            </div>
            {formData.postImg.type.startsWith("video/") ? (
              <video
                src={mediaPreview}
                controls
                className="max-h-80 w-full rounded-md bg-black object-contain"
              />
            ) : (
              <img
                src={mediaPreview}
                alt="Selected post media preview"
                className="max-h-80 w-full rounded-md object-contain"
              />
            )}
          </div>
        )}
        <hr className="w-[95%] my-5 mx-auto bg-gray-400 h-[2px]" />
        <div className="share-bottom flex">
          <div className="share-bottomRight flex justify-between w-[95%] mx-auto">
            <label className="flex items-center space-x-4 cursor-pointer bg-gray-100 px-2 rounded hover:bg-gray-200">
              <PermMedia htmlColor="tomato" />
              {/* add upload video as media later  */}
              <p className="text-[15px]">Photo</p>
              <input
                type="file"
                hidden
                name="postImg"
                onChange={handleFileChange}
                ref={fileInputRef}
                accept="image/*,video/*"
              />
            </label>
            <div className="flex items-center space-x-4">
              <button
                type="submit"
                className="bg-green-700 rounded-md px-3 py-1 text-white"
              >
                {sharing ? "Sharing..." : "Share"}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
