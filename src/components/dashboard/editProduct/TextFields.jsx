import { INPUT_CLASS, LABEL_CLASS } from "./fieldStyles";

/** The product's name and description. */
export default function TextFields({ values, onChange, idFor }) {
  return (
    <>
      <div>
        <label className={LABEL_CLASS} htmlFor={idFor("title")}>
          Product Name
        </label>
        <input
          type="text"
          id={idFor("title")}
          name="title"
          value={values.title}
          onChange={onChange}
          className={INPUT_CLASS}
          placeholder="Enter product name"
        />
      </div>

      <div>
        <label className={LABEL_CLASS} htmlFor={idFor("description")}>
          Description
        </label>
        <textarea
          id={idFor("description")}
          name="description"
          value={values.description}
          onChange={onChange}
          rows="3"
          className={INPUT_CLASS}
          placeholder="Enter product description"
        />
      </div>
    </>
  );
}
