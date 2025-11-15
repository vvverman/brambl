"use client";

interface StepTypeSelectProps {
  selected: "text" | "photo" | "video";
  setSelected: (value: "text" | "photo" | "video") => void;
}

export default function StepTypeSelect({ selected, setSelected }: StepTypeSelectProps) {
  return (
    <div className="space-y-4 p-4">
      <h2 className="text-lg font-semibold mb-2">Выберите тип поста</h2>
      <div className="flex flex-col gap-3">
        <label className="inline-flex items-center cursor-pointer">
          <input
            type="radio"
            name="postType"
            value="text"
            checked={selected === "text"}
            onChange={() => setSelected("text")}
            className="mr-2"
          />
          Только текст
        </label>
        <label className="inline-flex items-center cursor-pointer">
          <input
            type="radio"
            name="postType"
            value="photo"
            checked={selected === "photo"}
            onChange={() => setSelected("photo")}
            className="mr-2"
          />
          Фото и картинки
        </label>
        <label className="inline-flex items-center cursor-pointer">
          <input
            type="radio"
            name="postType"
            value="video"
            checked={selected === "video"}
            onChange={() => setSelected("video")}
            className="mr-2"
          />
          Видео
        </label>
      </div>
    </div>
  );
}
