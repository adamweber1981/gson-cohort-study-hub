"use strict";
/* Preserved from original homepage; keep course and exam paths exact. */
const STUDY_HUB = [
      // COURSE 1: Pathophysiology
      {
        course: "Pathophysiology",
        icon: "🧬",
        description: "Disease processes, mechanisms & clinical application",
        exams: [
          {name:"Exam 5",updatedAt:"2026-12-05T07:00:00Z",versions:[{version:"Exam 5 — 140-question practice bank",file:"exam.html?bank=pathophysiology-exam-5-standard&v=exam5",description:"50 questions: the 40-question blueprint plus 10 mixed items. Custom practice and three five-question case studies."}]},
          // Exam 2: each entry below becomes one clickable practice-exam card.
          {
            name: "Exam 2", updatedAt: "2026-10-25T12:00:00Z",
            versions: [
              {
                version: "2A",
                file: "Pathophysiology/Exam 2/Pathophysiology Exam 2a.html",
                description: "Practice version A with immediate study feedback."
              },
              {
                version: "2B",
                file: "Pathophysiology/Exam 2/Pathophysiology Exam 2b.html",
                description: "Practice version B for additional review and repetition."
              },
              {
                version: "2C",
                file: "Pathophysiology/Exam 2/Pathophysiology Exam 2c.html",
                description: "Practice version C with another mix of questions."
              },
              {
                version: "2D",
                file: "Pathophysiology/Exam 2/Pathophysiology Exam 2d.html",
                description: "Practice version D."
              }
            ]
          },
          {
            name: "Exam 4", updatedAt: "2026-11-13T12:00:00Z",
            versions: [{
              version: "Standard Exam and Custom Practice",
              file: "exam.html?bank=pathophysiology-exam-4-standard&v=endo-preview",
              description: "Take the randomized 50-question blueprint exam or choose from 240 questions across all three sections."
            }, {
              version: "Endocrine practice preview",
              file: "exam.html?bank=pathophysiology-exam-4-endocrine-draft&v=endo-preview",
              description: "Take a 13-question Endocrine blueprint attempt or customize practice from 40 draft questions."
            }, {
              version: "Cardiac practice preview",
              file: "exam.html?bank=pathophysiology-exam-4-cardiac-draft&v=cardiac-preview",
              description: "Take a 17-question Cardiac blueprint attempt or customize practice from 90 draft questions."
            }, {
              version: "GI/Hepatobiliary practice preview",
              file: "exam.html?bank=pathophysiology-exam-4-gi-draft&v=gi-preview",
              description: "Take a 20-question GI/Hepatobiliary blueprint attempt or customize practice from 110 draft questions."
            }]
          },
          {
            name: "Exam 3", updatedAt: "2026-10-28T12:00:00Z",
            versions: [{
              version: "Exam 3 — 232-question practice preview",
              file: "exam.html?bank=pathophysiology-exam-3-standard",
              description: "Practice preview: full 50-question blueprint or choose topics and question count."
            }]
          }
        ]
      },

      // COURSE 2: Pharmacology
      {
        course: "Pharmacology",
        icon: "💊",
        description: "Medication classes, safety, adverse effects & nursing considerations",
        exams: [
          {name:"Exam 5",updatedAt:"2026-12-11T18:00:00Z",versions:[{version:"Exam 5 — 272-question practice bank",file:"exam.html?bank=pharmacology-exam-5-standard&v=pharm5-20261211",description:"50-question standard exam: 26 Endocrine, 12 Pain/MSK, 12 GU/Reproductive. Custom practice by class and prototype, plus three five-question cases."}]},
          {name:"Exam 4",updatedAt:"2026-11-16T06:40:00Z",versions:[{version:"Exam 4 — development preview",file:"exam.html?bank=pharmacology-exam-4-standard&v=pharm4-dev",description:"50-question standard exam, custom practice, and three five-question case studies."}]},
          {name:"Exam 3",updatedAt:"2026-10-30T03:21:10Z",versions:[{version:"Exam 3 — 278-question practice bank",file:"exam.html?bank=pharmacology-exam-3-standard&v=pharm3-distractors-v2-20261029",description:"Revised answer choices: 26 medication entries with 10–11 direct questions each. Mixed 50-question practice or choose categories, drugs/classes, and count."}]},

          // Exam 2: each entry below becomes one clickable practice-exam card.
          {
            name: "Exam 2", updatedAt: "2026-10-25T12:00:00Z",
            versions: [
              {
                version: "Immunomodulators - 25Q",
                file: "Pharmacology/Exam 2/Pharmacology Exam 2 - Immunomodulators - 25 Questions.html",
                description: "25-question NCLEX-style clinical practice exam."
              },
              {
                version: "Immunomodulators",
                file: "Pharmacology/Exam 2/Pharmacology Exam 2 - Immunomodulators.html",
                description: "50-question focused review of immunomodulators, including Exam 1 content."
              },
              {
                version: "Immunomodulators V2",
                file: "Pharmacology/Exam 2/Pharmacology Exam 2 - Immunomodulators - Version 2.html",
                description: "50-question immunomodulator review, Version 2."
              },
              {
                version: "Anti-Inflammatories - 25Q",
                file: "Pharmacology/Exam 2/Pharmacology Exam 2 - Anti-Inflammatories - 25 Questions.html",
                description: "25-question NCLEX-style clinical practice exam."
              },
              {
                version: "Anti-Inflammatories",
                file: "Pharmacology/Exam 2/Pharmacology Exam 2 - Anti-Inflammatories.html",
                description: "50-question focused review of anti-inflammatory medications, including Exam 1 content."
              },
              {
                version: "Anti-Inflammatories V2",
                file: "Pharmacology/Exam 2/Pharmacology Exam 2 - Anti-Inflammatories - Version 2.html",
                description: "50-question anti-inflammatory review, Version 2."
              },
              {
                version: "Antineoplastics - 25Q",
                file: "Pharmacology/Exam 2/Pharmacology Exam 2 - Antineoplastics - 25 Questions.html",
                description: "25-question NCLEX-style clinical practice exam."
              },
              {
                version: "Antineoplastics",
                file: "Pharmacology/Exam 2/Pharmacology Exam 2 - Antineoplastics.html",
                description: "50-question focused review of antineoplastic medications, including Exam 1 content."
              },
              {
                version: "Antineoplastics V2",
                file: "Pharmacology/Exam 2/Pharmacology Exam 2 - Antineoplastics - Version 2.html",
                description: "50-question antineoplastic review, Version 2."
              },
              {
                version: "Anti-Infectives - 25Q",
                file: "Pharmacology/Exam 2/Pharmacology Exam 2 - Anti-Infectives - 25 Questions.html",
                description: "25-question NCLEX-style clinical practice exam."
              },
              {
                version: "Anti-Infectives",
                file: "Pharmacology/Exam 2/Pharmacology Exam 2 - Anti-Infectives.html",
                description: "50-question focused review of anti-infective medications, including Exam 1 content."
              },
              {
                version: "Anti-Infectives V2",
                file: "Pharmacology/Exam 2/Pharmacology Exam 2 - Anti-Infectives - Version 2.html",
                description: "50-question anti-infective review, Version 2."
              },
              {
                version: "2A",
                file: "Pharmacology/Exam 2/Pharmacology Exam 2a.html",
                description: "Practice version A with immediate feedback and rationales."
              },
              {
                version: "2B",
                file: "Pharmacology/Exam 2/Pharmacology Exam 2b.html",
                description: "Practice version B with immediate feedback, rationales, and linked references."
              },
              {
                version: "2C",
                file: "Pharmacology/Exam 2/Pharmacology Exam 2c.html",
                description: "Instructor-style NCLEX practice with immediate feedback and linked references."
              },
              {
                version: "2D",
                file: "Pharmacology/Exam 2/Pharmacology Exam 2d.html",
                description: "Shuffled NCLEX-style practice with immediate feedback and linked references."
              }
            ]
          }
        ]
      },

      // COURSE 3: Health Assessment
      {
        course: "Health Assessment",
        updatedAt: "2026-10-22",
        icon: "🩺",
        description: "Nursing assessment techniques, findings, documentation and clinical judgment",
        exams: [
          {name:"Exam 4",updatedAt:"2026-12-14T21:00:00Z",versions:[{version:"Exam 4 — 365-question practice bank",file:"exam.html?bank=health-assessment-exam-4-standard&v=ha4-20261214",description:"50 questions: 41 multiple choice and 9 alternate formats, including one family case. Custom practice across 36 blueprint subtopics and three standalone cases."}]},
          {name: "Exam 3", updatedAt: "2026-11-09T05:30:00Z", versions: [{version: "Exam 3 — 390-question practice bank", file: "exam.html?bank=health-assessment-exam-3-standard&v=ha3-390-v2-20261108", description: "Full 50-question blueprint with 33 MCQ, 12 alternate format and 5 pictures, or custom practice across seven chapters and 39 subcategories."}]},
          {
            name: "Exam 2", updatedAt: "2026-10-25T12:00:00Z",
            versions: [
              {
                version: "Health Assessment Exam 2 — Unified Bank",
                file: "exam.html?bank=health-assessment-exam-2-standard",
                description: "One 165-question deduplicated pool, with 50-question randomized exams following the Fall 2026 chapter, subtopic and 35/12/3 format blueprint."
              }            ]
          }
        ]
      },
      // COURSE 4: Fundamentals
      {
        course: "Fundamentals",
        updatedAt: "2026-10-22",
        icon: "📋",
        description: "Fundamentals of Nursing, patient safety, nursing care & clinical judgment",
        exams: [
          {name: "Exam 3", updatedAt: "2026-11-08T21:00:00Z", versions: [{version: "Exam 3 — 393-question practice bank", file: "exam.html?bank=fundamentals-exam-3-standard&v=fund3-review-393-20261111", description: "Full 50-question blueprint, custom practice from 393 categorized questions, or the dedicated 63-question Fundies Review exam."}]},
          {
            name: "Exam 2", updatedAt: "2026-10-25T12:00:00Z",
            versions: [
              {
                version: "Standard Exam Engine",
                file: "exam.html?bank=fundamentals-exam-2-qa-standard",
                description: "50-question randomized practice exam following the Fundamentals Exam 2 topic, subtopic, and question-type blueprint."
              },
              {
                version: "Med Math Exam Engine",
                file: "exam.html?bank=fundamentals-exam-2-qa-med-math",
                description: "25 randomized medication math questions per attempt from the 79-question practice pool. No blueprint required."
              }
            ]
          }
        ]
      }

    ];
