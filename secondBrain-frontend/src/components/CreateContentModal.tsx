import { useRef, useState } from "react";
import { CrossIcon } from "../icons/CrossIcon";
import { Button } from "./Button";
import { Input } from "./Input";
import { BACKEND_URL } from "../config";
import axios from "axios";
import { useContent } from "../hooks/useContent";

type ContentType = "youtube" | "twitter";

export function CreateContentModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const titleRef = useRef<HTMLInputElement>(null);
  const linkRef = useRef<HTMLInputElement>(null);
  const [type, setType] = useState<ContentType>("youtube");
  const { refresh } = useContent();

  async function addContent() {
    const title = titleRef.current?.value;
    const link = linkRef.current?.value;

    if (!title || !link) return;

    try {
      await axios.post(
        `${BACKEND_URL}/api/v1/content`,
        {
          title: titleRef.current?.value,
          link: linkRef.current?.value,
          type,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
          },
        }
      );
      refresh();
      onClose();
    } catch (err) {
      console.error(err);
      alert("Error adding content");
    }
  }

  return open ? (
    <>
      <div className="w-screen h-screen fixed top-0 left-0 bg-black opacity-50"></div>
      <div className="fixed top-0 left-0 w-screen h-screen flex justify-center items-center">
        <div className="bg-white p-6 rounded shadow-lg w-96">
          <div className="flex justify-end cursor-pointer" onClick={onClose}>
            <CrossIcon />
          </div>
          <Input reference={titleRef} placeholder="Title" />
          <Input reference={linkRef} placeholder="Link" />

          <div className="mt-4">
            <h1 className="mb-2">Type</h1>
            <div className="flex gap-2">
              <Button
                variant={type === "youtube" ? "Primary" : "Secondary"}
                text="Youtube"
                onClick={() => setType("youtube")}
              />
              <Button
                variant={type === "twitter" ? "Primary" : "Secondary"}
                text="Twitter"
                onClick={() => setType("twitter")}
              />
            </div>
          </div>

          <div className="mt-4 flex justify-center">
            <Button variant="Primary" text="Submit" onClick={addContent} />
          </div>
        </div>
      </div>
    </>
  ) : null;
}
