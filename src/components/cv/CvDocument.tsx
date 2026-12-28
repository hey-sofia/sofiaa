import {
  Document,
  Font,
  Link,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import type { CollectionEntry } from "astro:content";
import type { ReactNode } from "react";
import CvIcon, { type IconName } from "./CvIcon";
import CvLogo from "./CvLogo";
import { profile } from "../../data/profile";
import { formatDate } from "@helpers/dates";
import { toParagraphs } from "@helpers/text";

type CvDocumentProps = {
  experience: CollectionEntry<"experience">[];
  education: CollectionEntry<"education">[];
  projects: CollectionEntry<"projects">[];
};

/** Never hyphenate, so words stay intact when the PDF is searched or parsed */
Font.registerHyphenationCallback((word) => [word]);

/** A TTF copy of the website's font, as WOFF2 glyphs render blank in the PDF */
Font.register({
  family: "Excalifont",
  src: "./src/assets/fonts/Excalifont-Regular.ttf",
});

const colors = {
  text: "#1e293b",
  muted: "#565491",
  rule: "#B7C3F3",
  accent: "#6875ad",
};

const styles = StyleSheet.create({
  page: {
    paddingVertical: 32,
    paddingHorizontal: 48,
    fontFamily: "Helvetica",
    fontSize: 9.5,
    lineHeight: 1.4,
    color: colors.text,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16,
  },
  headerDetails: { flex: 1 },
  name: {
    fontFamily: "Excalifont",
    fontSize: 30,
    lineHeight: 1.2,
    color: colors.muted,
  },
  contact: { flexDirection: "row", gap: 14 },
  contactItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  /** Lifts icons to the centre of the capitals, rather than of the line box */
  contactIcon: { marginBottom: 3 },
  link: { color: colors.muted, textDecoration: "none" },
  summary: { marginTop: 8 },
  sectionTitle: {
    fontFamily: "Excalifont",
    fontSize: 16,
    lineHeight: 1.2,
    color: colors.muted,
    paddingBottom: 2,
    borderBottomWidth: 1.5,
    borderBottomColor: colors.rule,
    marginTop: 10,
    marginBottom: 5,
  },
  entry: { marginBottom: 9 },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  bold: { fontFamily: "Helvetica-Bold" },
  title: { fontFamily: "Helvetica-Bold", fontSize: 10.5 },
  muted: { color: colors.muted },
  paragraph: { marginTop: 3 },
  bullet: { flexDirection: "row", marginTop: 2 },
  bulletMarker: {
    width: 10,
    fontFamily: "Helvetica-Bold",
    fontSize: 14,
    lineHeight: 1,
    marginTop: -1.5,
    color: colors.accent,
  },
  bulletText: { flex: 1 },
});

const withoutProtocol = (url: string) =>
  url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

const ExternalLink = ({ url }: { url: string }) => (
  <Link src={url} style={styles.link}>
    {withoutProtocol(url)}
  </Link>
);

const Contact = ({
  icon,
  children,
}: {
  icon: IconName;
  children: ReactNode;
}) => (
  <View style={styles.contactItem}>
    <View style={styles.contactIcon}>
      <CvIcon name={icon} size={9} color={colors.accent} />
    </View>
    {children}
  </View>
);

const SectionTitle = ({ children }: { children: ReactNode }) => (
  <Text style={styles.sectionTitle} minPresenceAhead={60}>
    {children}
  </Text>
);

/** Title + dates row, with a subtitle; kept together across page breaks */
const EntryHeading = ({
  title,
  subtitle,
  from,
  to,
}: {
  title: string;
  subtitle: string;
  from: Date;
  to?: Date;
}) => (
  <View wrap={false} minPresenceAhead={40}>
    <View style={styles.row}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.muted}>
        {formatDate(from)} - {formatDate(to)}
      </Text>
    </View>
    <Text style={styles.muted}>{subtitle}</Text>
  </View>
);

const Paragraphs = ({ content }: { content?: string }) => (
  <>
    {toParagraphs(content).map((paragraph, i) => (
      <Text key={i} style={styles.paragraph}>
        {paragraph}
      </Text>
    ))}
  </>
);

const Bullets = ({ items }: { items: string[] }) => (
  <>
    {items.map((item) => (
      <View key={item} style={styles.bullet} wrap={false}>
        <Text style={styles.bulletMarker}>•</Text>
        <Text style={styles.bulletText}>{item}</Text>
      </View>
    ))}
  </>
);

const LabelledList = ({ label, items }: { label: string; items: string[] }) => (
  <Text style={styles.paragraph}>
    <Text style={styles.bold}>{label}: </Text>
    {items.join(", ")}
  </Text>
);

export default function CvDocument({
  experience,
  education,
  projects,
}: CvDocumentProps) {
  const roles = experience
    .flatMap(({ data: { company, location, roles } }) =>
      roles.map((role) => ({ ...role, ...role.cv, company, location })),
    )
    .sort((a, b) => b.from.getTime() - a.from.getTime());
  const courses = [...education].sort(
    (a, b) => b.data.from.getTime() - a.data.from.getTime(),
  );
  const orderedProjects = [...projects].sort(
    (a, b) => a.data.order - b.data.order,
  );

  return (
    <Document
      title={`${profile.name} - CV`}
      author={profile.name}
      language="en-GB"
    >
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View style={styles.headerDetails}>
            <Text style={styles.name}>{profile.name}</Text>
            <View style={styles.contact}>
              <Contact icon="location">
                <Text>{profile.location}</Text>
              </Contact>
              <Contact icon="email">
                <Link src={`mailto:${profile.email}`} style={styles.link}>
                  {profile.email}
                </Link>
              </Contact>
              <Contact icon="website">
                <ExternalLink url={profile.website} />
              </Contact>
            </View>
            <View style={styles.contact}>
              <Contact icon="github">
                <ExternalLink url={profile.github} />
              </Contact>
              <Contact icon="linkedin">
                <ExternalLink url={profile.linkedin} />
              </Contact>
            </View>
          </View>
          <Link src={profile.website}>
            <CvLogo size={64} />
          </Link>
        </View>
        <Text style={styles.summary}>{profile.cvSummary}</Text>

        <SectionTitle>Key skills</SectionTitle>
        {profile.cvSkills.map(({ area, skills }) => (
          <LabelledList key={area} label={area} items={skills} />
        ))}

        <SectionTitle>Experience</SectionTitle>
        {roles.map((role) => (
          <View key={`${role.company}-${role.title}`} style={styles.entry}>
            <EntryHeading
              title={role.title}
              subtitle={`${role.company}, ${role.location}`}
              from={role.from}
              to={role.to}
            />
            <Paragraphs content={role.description} />
            {role.cv?.highlights && <Bullets items={role.cv.highlights} />}
            {role.tech && <LabelledList label="Tech" items={role.tech} />}
          </View>
        ))}

        <SectionTitle>Education</SectionTitle>
        {courses.map(({ id, data }) => (
          <View key={id} style={styles.entry} wrap={false}>
            <EntryHeading
              title={data.course}
              subtitle={`${data.institution}, Grade: ${data.grade}`}
              from={data.from}
              to={data.to}
            />
          </View>
        ))}

        <SectionTitle>Projects</SectionTitle>
        {orderedProjects.map(({ id, data }) => (
          <View key={id} style={styles.entry} wrap={false}>
            <View style={styles.row}>
              <Text style={styles.title}>{data.title}</Text>
              <ExternalLink url={data.path} />
            </View>
            <Text style={styles.paragraph}>
              {data.cv?.description ?? data.description}
            </Text>
          </View>
        ))}
      </Page>
    </Document>
  );
}
