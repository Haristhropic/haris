import SmartImg from "@/components/site/SmartImg";

export default function Shot({accent, label, className = "", src}) {
  const phone = className.includes("phone");
  return (
    <figure className={`shot ${src ? "has-img" : "ph"} ${className}`} style={{"--acc": accent}} role="img" aria-label={label}>
      {src && (
        <SmartImg
          src={src}
          seed={src.split("/").pop().replace(/\.jpg$/, "")}
          w={phone ? 248 : 651}
          h={phone ? 537 : 407}
          loading="lazy"
        />
      )}
    </figure>
  );
}
