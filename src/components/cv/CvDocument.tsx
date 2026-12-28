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

const colors = { text: "#1e293b", muted: "#565491", rule: "#B7C3F3" };

const styles = StyleSheet.create({
  page: {
    paddingVertical: 40,
    paddingHorizontal: 48,
    fontFamily: "Helvetica",
    fontSize: 9.5,
    lineHeight: 1.4,
    color: colors.text,
  },
  name: {
    fontFamily: "Helvetica-Bold",
    fontSize: 24,
    lineHeight: 1.2,
    color: colors.muted,
  },
  contact: { flexDirection: "row", flexWrap: "wrap", columnGap: 14 },
  link: { color: colors.muted, textDecoration: "none" },
  summary: { marginTop: 8 },
  sectionTitle: {
    fontFamily: "Helvetica-Bold",
    fontSize: 13,
    color: colors.muted,
    paddingBottom: 2,
    borderBottomWidth: 1.5,
    borderBottomColor: colors.rule,
    marginTop: 14,
    marginBottom: 6,
  },
  entry: { marginBottom: 9 },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  bold: { fontFamily: "Helvetica-Bold" },
  title: { fontFamily: "Helvetica-Bold", fontSize: 10.5 },
  muted: { color: colors.muted },
  paragraph: { marginTop: 3 },
});

const withoutProtocol = (url: string) =>
  url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

const ExternalLink = ({ url }: { url: string }) => (
  <Link src={url} style={styles.link}>
    {withoutProtocol(url)}
  </Link>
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
        <Text style={styles.name}>{profile.name}</Text>
        <View style={styles.contact}>
          <Text>{profile.location}</Text>
          <Link src={`mailto:${profile.email}`} style={styles.link}>
            {profile.email}
          </Link>
          <ExternalLink url={profile.website} />
          <ExternalLink url={profile.github} />
          <ExternalLink url={profile.linkedin} />
        </View>
        <Text style={styles.summary}>{profile.cvSummary}</Text>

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
            {role.tech && (
              <LabelledList label="Tools + technologies" items={role.tech} />
            )}
          </View>
        ))}

        <SectionTitle>Education</SectionTitle>
        {courses.map(({ id, data, body }) => (
          <View key={id} style={styles.entry} wrap={false}>
            <EntryHeading
              title={data.course}
              subtitle={`${data.institution}, Grade: ${data.grade}`}
              from={data.from}
              to={data.to}
            />
            <LabelledList label="Modules" items={data.modules} />
            <Paragraphs content={body} />
          </View>
        ))}

        <SectionTitle>Projects</SectionTitle>
        {orderedProjects.map(({ id, data }) => (
          <View key={id} style={styles.entry} wrap={false}>
            <View style={styles.row}>
              <Text style={styles.title}>{data.title}</Text>
              <ExternalLink url={data.path} />
            </View>
            <Text style={styles.paragraph}>{data.description}</Text>
          </View>
        ))}
      </Page>
    </Document>
  );
}
