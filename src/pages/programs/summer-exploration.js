import React from 'react';
import Header from '../../components/header';
import Footer from '../../components/footer';
import SEO from '../../components/seo';
import SummerCampInquiry from '../../components/summer-camp-inquiry';
import { SummerProgramBody } from '../../components/summer-program';
import program from '../../../content/summer-camp.json';
import { PROGRAM_NAME, programDescription, programState } from '../../utils/summer-program';

const SummerExploration = () => {
  const state = programState(program);
  return <>
    <SEO title={PROGRAM_NAME} description={state.isOpen ? programDescription(program) : state.statusMessage} />
    <Header height={100} />
    <main className="content"><SummerProgramBody program={program} /></main>
    <SummerCampInquiry program={program} />
    <Footer />
  </>;
};

export default SummerExploration;
