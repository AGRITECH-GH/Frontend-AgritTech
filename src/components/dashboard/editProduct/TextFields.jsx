import FieldError from "./FieldError";
import { INPUT_CLASS, LABEL_CLASS, boxClass } from "./fieldStyles";

const describedBy = (idFor, name, errors) => (errors[name] ? idFor(`${name}-error`) : undefined);

/** The product's name and description. */
export default function TextFields({ values, errors, onChange, idFor }) {
  return (
    <>
      <div>
        <label className={LABEL_CLASS} htmlFor={idFor("title")}>
          Product name
        </label>
        <div className={`mt-1 ${boxClass(errors.title)}`}>
          <input
            type="text"
            id={idFor("title")}
            name="title"
            value={values.title}
            onChange={onChange}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={describedBy(idFor, "title", errors)}
            className={INPUT_CLASS}
          />
        </div>
        <FieldError id={idFor("title-error")} message={errors.title} />
      </div>

      <div>
        <label className={LABEL_CLASS} htmlFor={idFor("description")}>
          Description
        </label>
        <div className={`mt-1 ${boxClass(errors.description)}`}>
          <textarea
            id={idFor("description")}
            name="description"
            value={values.description}
            onChange={onChange}
            rows="3"
            aria-invalid={Boolean(errors.description)}
            aria-describedby={describedBy(idFor, "description", errors)}
            className={INPUT_CLASS}
          />
        </div>
        <FieldError id={idFor("description-error")} message={errors.description} />
      </div>
    </>
  );
}
