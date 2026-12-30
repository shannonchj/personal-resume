function Section({ id, title, englishTitle, children }) {
  return (
    <section className="section" id={id}>
      <h2 className="section-heading">
        {title}
        <span>{englishTitle}</span>
      </h2>
      {children}
    </section>
  );
}

function ProjectPreview({ type }) {
  return (
    <div className={`project-preview preview-${type}`} aria-hidden="true">
      <div className="preview-toolbar"><span /><span /><span /></div>
      <div className="preview-content">
        <div className="preview-sidebar"><i /><i /><i /></div>
        <div className="preview-main">
          <i className="preview-title" />
          <i /><i /><i />
          <div className="preview-cards"><b /><b /><b /></div>
        </div>
      </div>
    </div>
  );
}

// content.json 的 status 對應顯示文字與樣式；未填或未定義的狀態不顯示標籤
const PROJECT_STATUS = {
  completed: { label: "已完成", modifier: "completed" },
  in_progress: { label: "進行中", modifier: "in-progress" },
};

function ProjectList({ projects }) {
  return (
    <div className="project-grid">
      {projects.map((project) => {
        const status = PROJECT_STATUS[project.status];
        return (
          <article
            className={`project-card${status ? ` project-card-${status.modifier}` : ""}`}
            key={project.title}
          >
            <ProjectPreview type={project.preview || "portfolio"} />
            <div className="project-card-content">
              {status && <p className="project-status">{status.label}</p>}
              <h3>{project.title}</h3>
              {project.category && <p className="entry-meta">{project.category}</p>}
              {project.overview && (
                <p className="entry-description">{project.overview}</p>
              )}
              {project.skills && project.skills.length > 0 && (
                <ul className="skill-list project-skills">
                  {project.skills.map((skill) => <li key={skill}>{skill}</li>)}
                </ul>
              )}
              {(project.role || project.implementation || project.result) && (
                <div className="project-details">
                  {project.role && <p><strong>我的角色：</strong>{project.role}</p>}
                  {project.implementation && (
                    <p><strong>實作：</strong>{project.implementation}</p>
                  )}
                  {project.result && <p><strong>成果：</strong>{project.result}</p>}
                </div>
              )}
              {project.links && project.links.length > 0 && (
                <div className="project-links" aria-label={`${project.title} 專案連結`}>
                  {project.links.map((link) => (
                    <a
                      href={link.href}
                      key={link.label}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {link.label} ↗
                    </a>
                  ))}
                </div>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}

function EntryList({ entries }) {
  return (
    <div className="entry-list">
      {entries.map((entry) => (
        <article className="entry" key={`${entry.date}-${entry.title}`}>
          <div className="entry-date">{entry.date}</div>
          <div className="entry-content">
            <h3>{entry.title}</h3>
            {entry.organization && <p className="entry-meta">{entry.organization}</p>}
            {entry.description && (
              <ul className="entry-bullets">
                <li>{entry.description}</li>
              </ul>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}

// 經歷可為「日期型」（date/title/organization）或「分組型」（category/items，例如社團）
const CATEGORY_LABELS = { club: "社團", competition: "競賽" };

function categoryLabel(category) {
  return CATEGORY_LABELS[category] || category;
}

function isGroupEntry(entry) {
  return Array.isArray(entry.items);
}

function courseEntries(courses) {
  return (courses || []).map((course) => ({ date: course.date, title: course.name }));
}

function ExperienceList({ entries }) {
  const groups = entries.filter(isGroupEntry);
  const dated = entries.filter((entry) => !isGroupEntry(entry));
  return (
    <>
      {dated.length > 0 && <EntryList entries={dated} />}
      {groups.length > 0 && (
        <div className="entry-list experience-groups">
          {groups.map((group) => (
            <article className="entry experience-group" key={group.category}>
              <div className="entry-date">{categoryLabel(group.category)}</div>
              <div className="entry-content">
                <ul className="entry-bullets">
                  {group.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
                {group.description && (
                  <p className="entry-description">{group.description}</p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

function displayUrl(href) {
  return href.replace(/^mailto:/, "").replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

// 中英混合標題拆成「中文」與「英文」兩段：以最後一個中日韓字元（含全形符號）後接的英文為英文標題
function splitTitle(title) {
  const match = title.match(/^(.*[\u3000-\u9fff\uff00-\uffef])\s*([A-Za-z].*)$/);
  return match ? { zh: match[1].trim(), en: match[2].trim() } : { zh: title, en: "" };
}

function PrintSection({ title, children }) {
  return (
    <section className="pr-section">
      <h2 className="pr-heading">{title}</h2>
      {children}
    </section>
  );
}

// 列印專用的單頁履歷（傳統單欄模板），螢幕上隱藏，僅在列印／下載 PDF 時顯示
function PrintResume({ resume }) {
  const { profile, skills, projects, experience, education, links } = resume;
  const courses = courseEntries(resume.course);
  const experienceGroups = experience.filter(isGroupEntry);
  const datedExperience = experience.filter((entry) => !isGroupEntry(entry));
  // 技能分組標記 section: "additional" 者（如語言、證照）移到「其他」段落
  const techSkills = skills.filter((group) => group.section !== "additional");
  const additionalRows = [
    ...skills
      .filter((group) => group.section === "additional")
      .map((group) => ({ label: group.category, items: group.items })),
    ...experienceGroups.map((group) => ({
      label: categoryLabel(group.category),
      items: group.items,
      description: group.description,
    })),
  ];
  const emails = links.filter(
    (link) => link.href && !link.placeholder && link.href.startsWith("mailto:")
  );
  // 列印版摘要只取 introduction，以維持單頁；about 僅顯示於網頁
  const summary = profile.introduction;

  return (
    <div className="print-resume" aria-hidden="true">
      <header className="pr-header">
        <div className="pr-header-main">
          <h1>{profile.name}</h1>
          <p className="pr-title">{profile.title}</p>
          {profile.tags && profile.tags.length > 0 && (
            <p className="pr-contact">{profile.tags.join(" · ")}</p>
          )}
        </div>
        {emails.length > 0 && (
          <p className="pr-contact pr-header-side">
            {emails.map((link) => displayUrl(link.href)).join("  |  ")}
          </p>
        )}
      </header>

      {summary && (
        <PrintSection title="個人摘要 Summary">
          <p className="pr-text">{summary}</p>
        </PrintSection>
      )}

      <PrintSection title={courses.length > 0 ? "學歷與培訓 Education & Training" : "學歷 Education"}>
        {education.map((entry) => (
          <article className="pr-entry" key={`${entry.date}-${entry.title}`}>
            <div className="pr-entry-head">
              <h3>{entry.organization}｜{entry.title}</h3>
              <span className="pr-date">{entry.date}</span>
            </div>
            {entry.description && <p className="pr-text">{entry.description}</p>}
          </article>
        ))}
        {courses.length > 0 && (
          <div className="pr-courses">
            {courses.map((entry) => (
              <div className="pr-entry pr-entry-compact" key={`${entry.date}-${entry.title}`}>
                <div className="pr-entry-head">
                  <h3>{entry.title}</h3>
                  <span className="pr-date">{entry.date}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </PrintSection>

      <PrintSection title="技能 Skills">
        <dl className="pr-skills">
          {techSkills.map((group) => (
            <div className="pr-skill-row" key={group.category}>
              <dt>{group.category}</dt>
              <dd>{group.items.join(" · ")}</dd>
            </div>
          ))}
        </dl>
      </PrintSection>

      <PrintSection title="專案經驗 Projects">
        {projects.map((project) => {
          const title = splitTitle(project.title);
          const status = PROJECT_STATUS[project.status];
          return (
            <article className="pr-entry pr-project" key={project.title}>
              <div className="pr-entry-head">
                <h3>
                  {title.zh}
                  {status && <span className="pr-status">{status.label}</span>}
                  {title.en && <span className="pr-title-en">{title.en}</span>}
                </h3>
                {project.category && <span className="pr-date">{project.category}</span>}
              </div>
              {project.skills && project.skills.length > 0 && (
                <p className="pr-meta">{project.skills.join(" · ")}</p>
              )}
              <div className="pr-details">
                {project.overview && <p>{project.overview}</p>}
                {project.role && <p><strong>角色：</strong>{project.role}</p>}
                {project.implementation && <p><strong>實作：</strong>{project.implementation}</p>}
                {project.result && <p><strong>成果：</strong>{project.result}</p>}
              </div>
            </article>
          );
        })}
      </PrintSection>

      {datedExperience.length > 0 && (
        <PrintSection title="經歷 Experience">
          {datedExperience.map((entry) => (
            <article className="pr-entry" key={`${entry.date}-${entry.title}`}>
              <div className="pr-entry-head">
                <h3>{entry.organization}｜{entry.title}</h3>
                <span className="pr-date">{entry.date}</span>
              </div>
              {entry.description && (
                <ul className="pr-bullets"><li>{entry.description}</li></ul>
              )}
            </article>
          ))}
        </PrintSection>
      )}

      {additionalRows.length > 0 && (
        <PrintSection title="其他 Additional">
          <dl className="pr-skills">
            {additionalRows.map((row) => (
              <div className="pr-skill-row" key={row.label}>
                <dt>{row.label}</dt>
                <dd>
                  {row.items.join(" · ")}
                  {row.description && <p className="pr-text pr-group-text">{row.description}</p>}
                </dd>
              </div>
            ))}
          </dl>
        </PrintSection>
      )}

    </div>
  );
}

function App({ resume }) {
  const [isDarkMode, setIsDarkMode] = React.useState(true);

  React.useEffect(() => {
    document.documentElement.dataset.theme = isDarkMode ? "dark" : "light";
  }, [isDarkMode]);

  return (
    <>
    <div className="page-shell">
      <header className="site-header">
        <a className="brand" href="#top" aria-label={`${resume.profile.name}首頁`}>
          個人履歷
        </a>
        <div className="header-tools">
          <nav className="site-nav" aria-label="主要導覽">
            <a href="#about">關於</a>
            <a href="#skills">技能</a>
            <a href="#projects">作品</a>
            {resume.experience.length > 0 && <a href="#experience">經歷</a>}
            <a href="#education">學歷</a>
            {courseEntries(resume.course).length > 0 && <a href="#training">課程</a>}
          </nav>
          <div className="utility-actions">
            <button
              className="utility-button theme-toggle"
              type="button"
              aria-pressed={isDarkMode}
              aria-label={isDarkMode ? "切換淺色模式" : "切換深色模式"}
              title={isDarkMode ? "切換淺色模式" : "切換深色模式"}
              onClick={() => setIsDarkMode((currentMode) => !currentMode)}
            >
              <span aria-hidden="true">{isDarkMode ? "☀" : "☾"}</span>
            </button>
            <button
              className="utility-button"
              type="button"
              onClick={() => window.print()}
            >
              下載 PDF 履歷
            </button>
          </div>
        </div>
      </header>

      <main className="content" id="top">
        <section className="hero" aria-labelledby="profile-name">
          <p className="eyebrow">{resume.profile.location}</p>
          <h1 id="profile-name">{resume.profile.name}</h1>
          <p className="hero-title">{resume.profile.title}</p>
          <p className="hero-description">{resume.profile.introduction}</p>
          {resume.profile.tags && resume.profile.tags.length > 0 && (
            <ul className="skill-list profile-tags">
              {resume.profile.tags.map((tag) => <li key={tag}>{tag}</li>)}
            </ul>
          )}
          <div className="hero-actions">
            <a className="button button-primary" href="#projects">查看專案</a>
            <a className="button button-secondary" href="#contact">聯絡我</a>
          </div>
        </section>

        <Section id="about" title="關於我" englishTitle="About Me">
          <p className="about-description">{resume.about.description}</p>
        </Section>

        <Section id="skills" title="技能與核心能力" englishTitle="Skills">
          <div className="skill-groups">
            {resume.skills.map((group) => (
              <article className="skill-group" key={group.category}>
                <h3>{group.category}</h3>
                <ul className="skill-list">
                  {group.items.map((skill) => <li key={skill}>{skill}</li>)}
                </ul>
              </article>
            ))}
          </div>
        </Section>

        <Section id="projects" title="精選作品" englishTitle="Projects">
          <ProjectList projects={resume.projects} />
        </Section>

        {resume.experience.length > 0 && (
          <Section id="experience" title="經歷" englishTitle="Experience">
            <ExperienceList entries={resume.experience} />
          </Section>
        )}

        <Section id="education" title="學歷" englishTitle="Education">
          <EntryList entries={resume.education} />
        </Section>

        {courseEntries(resume.course).length > 0 && (
          <Section id="training" title="課程與培訓" englishTitle="Training">
            <EntryList entries={courseEntries(resume.course)} />
          </Section>
        )}

        <Section id="contact" title="聯絡我" englishTitle="Contact">
          <p className="about-description">歡迎透過 Email 或社群平台與我聯繫。</p>
          <div className="contact-links">
            {resume.links.map((link) => (
              link.href && !link.placeholder ? (
                <a
                  className="contact-link"
                  href={link.href}
                  key={link.label}
                  target={link.label === "Email" ? undefined : "_blank"}
                  rel={link.label === "Email" ? undefined : "noreferrer"}
                >
                  {link.label} ↗
                </a>
              ) : (
                <span className="contact-link link-pending" key={link.label}>
                  {link.label}（請更新連結）
                </span>
              )
            ))}
          </div>
        </Section>
      </main>

      <footer className="site-footer">
        <p>© {new Date().getFullYear()} {resume.profile.name}. 保留所有權利。</p>
      </footer>
    </div>
    <PrintResume resume={resume} />
    </>
  );
}

function ResumeLoader() {
  const [resume, setResume] = React.useState(null);
  const [error, setError] = React.useState(null);

  React.useEffect(() => {
    fetch("./content.json", { cache: "no-cache" })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`載入內容失敗（HTTP ${response.status}）`);
        }
        return response.json();
      })
      .then(setResume)
      .catch(setError);
  }, []);

  if (error) {
    return <p role="alert">無法載入履歷內容：{error.message}</p>;
  }
  if (!resume) {
    return <p>履歷載入中…</p>;
  }

  return <App resume={resume} />;
}

ReactDOM.createRoot(document.getElementById("root")).render(<ResumeLoader />);